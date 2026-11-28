/** Activity content (Inhalt), material lists (Materiallisten), checklists and comments. */
import { Command } from 'commander'
import { readFileSync } from 'node:fs'
import type { Client } from '../client.js'
import { idFromIri, link } from '../client.js'
import { getClient } from '../context.js'
import { EcampError } from '../errors.js'
import {
  toChecklist,
  toChecklistItem,
  toComment,
  toContentNode,
  toMaterialItem,
  toMaterialList,
  type Activity,
  type ContentNode,
} from '../model.js'
import { out, printJson, printList, printResult } from '../output.js'
import { confirm } from '../prompt.js'
import {
  campIri,
  listChecklists,
  listCollaborators,
  listMaterialLists,
  listPeriods,
  pickOne,
  resolveActivity,
  resolveCamp,
  resolveChecklist,
  resolveMaterialList,
  resolvePeriod,
} from '../resolve.js'
import { action, campOption, examples, parseJsonArg, reportDryRun } from '../cmd.js'
import { contentNodeText } from '../describe.js'
import { applyContent, findOrCreateContentNode, type ImportReport } from '../plan.js'
import { readStructured } from './misc.js'
import { textToHtml } from '../html.js'

async function ctx(g: Parameters<typeof getClient>[0], o: Record<string, unknown>) {
  const client = await getClient(g)
  const camp = await resolveCamp(client, o.camp as string | undefined)
  return { client, camp }
}

export async function activityNodes(client: Client, a: Activity): Promise<ContentNode[]> {
  const res = await client.get(`activities/${a.id}`)
  const root = link(res, 'rootContentNode')
  if (!root) return []
  return (await client.list('content_nodes', { root })).map(toContentNode).sort((x, y) => x.position - y.position)
}

function pickNode(nodes: ContentNode[], ref: string): ContentNode {
  const usable = nodes.filter((n) => !['column_layouts', 'responsive_layouts'].includes(n.kind))
  return pickOne(ref, usable, 'content node', [(n) => n.instanceName, (n) => n.type], (n) => `${n.instanceName || n.type} (${n.kind})`, (n) => n.id)
}

function emptyReport(): ImportReport {
  return { camp: { id: '', title: '', created: false }, created: {}, updated: {}, deleted: {}, unchanged: {}, warnings: [], activities: [] }
}

function readValue(o: Record<string, unknown>): string | undefined {
  if (o.text !== undefined) return String(o.text)
  if (o.file) return String(o.file) === '-' ? readFileSync(0, 'utf8') : readFileSync(String(o.file), 'utf8')
  return undefined
}

export function registerContent(program: Command) {
  const content = program.command('content').description('Activity content: Roter Faden, Programm (Storyboard), Sicherheit, Notizen, Material, J+S fields')

  examples(
    content
      .command('list <activity>')
      .alias('ls')
      .description('List the content blocks of an activity')
      .addOption(campOption())
      .action(
        action(async ([ref], o, g) => {
          const { client, camp } = await ctx(g, o)
          const a = await resolveActivity(client, camp, ref as string)
          const nodes = (await activityNodes(client, a)).filter((n) => !['column_layouts', 'responsive_layouts'].includes(n.kind))
          printList(
            nodes.map((n) => ({ ...n, text: contentNodeText(n) })),
            [
              { key: 'id', header: 'ID' },
              { key: 'type', header: 'TYPE' },
              { key: 'instanceName', header: 'NAME' },
              { key: 'slot', header: 'SLOT' },
              { key: 'text', header: 'CONTENT', width: 60 },
            ],
          )
        }),
      ),
    ['ecamp content list 2.3'],
  )

  content
    .command('show <activity> <block>')
    .description('Show one content block (block = type like Storyboard, instance name, or id)')
    .addOption(campOption())
    .action(
      action(async ([ref, block], o, g) => {
        const { client, camp } = await ctx(g, o)
        const a = await resolveActivity(client, camp, ref as string)
        const n = pickNode(await activityNodes(client, a), block as string)
        let items: unknown[] | undefined
        if (n.kind === 'material_nodes') items = (await client.list('material_items', { materialNode: n.iri })).map(toMaterialItem)
        if (out.json) return printJson({ ...n, text: contentNodeText(n), ...(items && { materialItems: items }) })
        process.stdout.write((contentNodeText(n, (items as ReturnType<typeof toMaterialItem>[]) ?? []) ?? '(leer)') + '\n')
      }),
    )

  examples(
    content
      .command('set <activity> <block>')
      .description('Replace the content of a block. Text blocks take text/markdown/HTML; Storyboard takes rows; multi-selects take option keys; Material takes items')
      .addOption(campOption())
      .option('-t, --text <text>', 'text (light markdown: "- " lists, **bold**, blank line = paragraph)')
      .option('-f, --file <file>', 'read text from a file (- = stdin)')
      .option('--json-value <json|@file>', 'structured value: Storyboard [{time,text,responsible}], Material [{article,quantity,unit,list}], multi-select ["key",...]')
      .option('--no-create', 'fail instead of adding the block when the activity does not have it')
      .action(
        action(async ([ref, block], o, g) => {
          const { client, camp } = await ctx(g, o)
          const a = await resolveActivity(client, camp, ref as string)
          const nodes = await activityNodes(client, a)
          let value: unknown = readValue(o)
          if (o.jsonValue !== undefined) {
            const s = String(o.jsonValue)
            value = s.startsWith('@') ? readStructured(s.slice(1)) : parseJsonArg(s, '--json-value')
          }
          if (value === undefined) throw new EcampError('usage', 'Pass --text, --file or --json-value')
          let node: ContentNode | undefined
          try {
            node = pickNode(nodes, block as string)
          } catch (e) {
            if (!(e instanceof EcampError && e.code === 'not_found' && o.create !== false)) throw e
          }
          const report = emptyReport()
          if (!node) node = await createNode(client, nodes, await client.list('content_types'), block as string, report)
          if (!node) throw new EcampError('not_found', `Could not add block "${block}"`, { hint: report.warnings.join('; ') })
          if (node.kind === 'storyboards' && typeof value === 'string') value = [{ text: value }]
          await applyContent(client, camp, node, value, { materialLists: await listMaterialLists(client, camp), report })
          if (reportDryRun(client)) return
          const changed = Object.values(report.updated).reduce((s, v) => s + v, 0) + Object.values(report.created).reduce((s, v) => s + v, 0) + Object.values(report.deleted).reduce((s, v) => s + v, 0)
          printResult(`${a.title} / ${node.instanceName || node.type}: ${changed ? 'updated' : 'unchanged'}`, { ok: true, activityId: a.id, nodeId: node.id, changed: changed > 0, ...report, warnings: report.warnings })
        }),
      ),
    [
      'ecamp content set 2.3 Storycontext --text "Die Ritter suchen den verlorenen Schatz."',
      'ecamp content set 2.3 SafetyConsiderations -f sicherheit.md',
      `ecamp content set 2.3 Storyboard --json-value '[{"time":"0\\'","text":"Einstieg","responsible":"AB"},{"time":"15\\'","text":"Posten"}]'`,
      `ecamp content set 2.3 Material --json-value '[{"article":"Seil","quantity":2,"unit":"Stk","list":"Baumarkt"}]'`,
      `ecamp content set 2.3 LAThematicArea --json-value '["natureAndEnvironment"]'`,
    ],
  )

  content
    .command('add <activity> <type>')
    .description('Add a content block of a type (e.g. Notes, SafetyConsiderations, Storyboard)')
    .addOption(campOption())
    .option('--name <s>', 'instance name (shown as the block title)')
    .action(
      action(async ([ref, type], o, g) => {
        const { client, camp } = await ctx(g, o)
        const a = await resolveActivity(client, camp, ref as string)
        const nodes = await activityNodes(client, a)
        const report = emptyReport()
        const node = await createNode(client, nodes, await client.list('content_types'), type as string, report, true)
        if (!node) throw new EcampError('not_found', `Could not add "${type}"`, { hint: report.warnings.join('; ') })
        if (o.name) await client.patch(node.iri, { instanceName: o.name })
        if (reportDryRun(client)) return
        printResult(`Added ${type} to ${a.title}`, { ok: true, ...node })
      }),
    )

  content
    .command('remove <activity> <block>')
    .alias('rm')
    .description('Delete a content block')
    .addOption(campOption())
    .action(
      action(async ([ref, block], o, g) => {
        const { client, camp } = await ctx(g, o)
        const a = await resolveActivity(client, camp, ref as string)
        const n = pickNode(await activityNodes(client, a), block as string)
        if (!client.dryRun) await confirm(`Delete block ${n.instanceName || n.type} of ${a.title}?`, g.yes)
        await client.delete(n.iri)
        if (reportDryRun(client)) return
        printResult(`Deleted ${n.instanceName || n.type}`, { ok: true, deleted: n.id })
      }),
    )

  registerMaterial(program)
  registerChecklists(program)
  registerComments(program)
}

async function createNode(client: Client, nodes: ContentNode[], types: Awaited<ReturnType<Client['list']>>, typeName: string, report: ImportReport, force = false) {
  // forcing a new block: hide existing blocks of that type so the helper creates one
  const visible = force ? nodes.filter((n) => n.type.toLowerCase() !== typeName.toLowerCase()) : nodes
  return findOrCreateContentNode(client, typeName, visible, types, report)
}

function registerMaterial(program: Command) {
  const mat = program.command('material').description('Materiallisten and material items')

  mat
    .command('lists')
    .description('List material lists')
    .addOption(campOption())
    .action(
      action(async (_a, o, g) => {
        const { client, camp } = await ctx(g, o)
        printList(await listMaterialLists(client, camp), [
          { key: 'id', header: 'ID' },
          { key: 'name', header: 'NAME' },
          { key: 'itemCount', header: 'ITEMS' },
          { key: 'personal', header: 'PERSONAL', get: (r) => (r.personalForCollaboratorId ? 'yes' : '') },
        ])
      }),
    )

  mat
    .command('list-create <name>')
    .description('Create a material list (e.g. Baumarkt, Lebensmittel)')
    .addOption(campOption())
    .action(
      action(async ([name], o, g) => {
        const { client, camp } = await ctx(g, o)
        const ex = (await listMaterialLists(client, camp)).find((l) => l.name.toLowerCase() === String(name).toLowerCase())
        if (ex) return printResult(`List ${name} already exists`, ex as unknown as Record<string, unknown>)
        const res = await client.post('material_lists', { camp: campIri(client, camp), name })
        if (reportDryRun(client)) return
        const l = toMaterialList(res)
        printResult(`Created list ${l.name}`, l as unknown as Record<string, unknown>)
      }),
    )

  mat
    .command('list-rename <list> <name>')
    .addOption(campOption())
    .action(
      action(async ([ref, name], o, g) => {
        const { client, camp } = await ctx(g, o)
        const l = await resolveMaterialList(client, camp, ref as string)
        await client.patch(`material_lists/${l.id}`, { name })
        if (reportDryRun(client)) return
        printResult(`Renamed ${l.name} -> ${name}`, { ok: true, id: l.id, name })
      }),
    )

  mat
    .command('list-delete <list>')
    .addOption(campOption())
    .action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o)
        const l = await resolveMaterialList(client, camp, ref as string)
        if (!client.dryRun) await confirm(`Delete material list ${l.name} with all items?`, g.yes)
        await client.delete(`material_lists/${l.id}`)
        if (reportDryRun(client)) return
        printResult(`Deleted list ${l.name}`, { ok: true, deleted: l.id })
      }),
    )

  examples(
    mat
      .command('items')
      .alias('ls')
      .description('List material items (whole camp, one list, one activity or one period)')
      .addOption(campOption())
      .option('-l, --list <list>', 'only this material list')
      .option('-a, --activity <activity>', 'only this activity')
      .option('-p, --period <period>', 'only items attached to this period')
      .action(
        action(async (_a, o, g) => {
          const { client, camp } = await ctx(g, o)
          const query: Record<string, string> = { camp: campIri(client, camp) }
          if (o.list) query.materialList = client.iri(`material_lists/${(await resolveMaterialList(client, camp, o.list as string)).id}`)
          if (o.period) query.period = client.iri(`periods/${(await resolvePeriod(client, camp, o.period as string)).id}`)
          let items = (await client.list('material_items', query)).map(toMaterialItem)
          const lists = await listMaterialLists(client, camp)
          if (o.activity) {
            const a = await resolveActivity(client, camp, o.activity as string)
            const ids = new Set((await activityNodes(client, a)).filter((n) => n.kind === 'material_nodes').map((n) => n.id))
            items = items.filter((i) => i.materialNodeId && ids.has(i.materialNodeId))
          }
          printList(
            items.map((i) => ({ ...i, list: lists.find((l) => l.id === i.materialListId)?.name ?? null })),
            [
              { key: 'id', header: 'ID' },
              { key: 'quantity', header: 'QTY' },
              { key: 'unit', header: 'UNIT' },
              { key: 'article', header: 'ARTICLE' },
              { key: 'list', header: 'LIST' },
            ],
          )
        }),
      ),
    ['ecamp material items --list Baumarkt', 'ecamp material items --activity 2.3 --json'],
  )

  examples(
    mat
      .command('add <article>')
      .description('Add a material item to a list, attached to an activity (its Material block) or to a period')
      .addOption(campOption())
      .requiredOption('-l, --list <list>', 'material list')
      .option('--quantity <n>', 'Menge')
      .option('--unit <s>', 'Einheit')
      .option('-a, --activity <activity>', 'attach to this activity\'s Material block')
      .option('-p, --period <period>', 'attach to a period (Lagermaterial) instead')
      .action(
        action(async ([article], o, g) => {
          const { client, camp } = await ctx(g, o)
          const l = await resolveMaterialList(client, camp, o.list as string)
          const body: Record<string, unknown> = {
            materialList: client.iri(`material_lists/${l.id}`),
            article,
            quantity: o.quantity !== undefined ? Number(o.quantity) : null,
            unit: (o.unit as string) ?? null,
          }
          if (o.activity) {
            const a = await resolveActivity(client, camp, o.activity as string)
            const node = (await activityNodes(client, a)).find((n) => n.kind === 'material_nodes')
            if (!node) throw new EcampError('not_found', `${a.title} has no Material block`, { hint: `ecamp content add ${a.id} Material` })
            body.materialNode = node.iri
          } else {
            const periods = await listPeriods(client, camp)
            const p = o.period ? await resolvePeriod(client, camp, o.period as string) : periods[0]
            body.period = client.iri(`periods/${p.id}`)
          }
          const res = await client.post('material_items', body)
          if (reportDryRun(client)) return
          const it = toMaterialItem(res)
          printResult(`Added ${it.quantity ?? ''} ${it.unit ?? ''} ${it.article} to ${l.name}`.replace(/\s+/g, ' '), it as unknown as Record<string, unknown>)
        }),
      ),
    ['ecamp material add Seil --quantity 4 --unit Stk -l Baumarkt -a 2.3', 'ecamp material add Blache -l Lagermaterial --quantity 6'],
  )

  mat
    .command('update <item>')
    .description('Update a material item (by id)')
    .option('--article <s>', 'Artikel')
    .option('--quantity <n>', 'Menge')
    .option('--unit <s>', 'Einheit')
    .option('-l, --list <list>', 'move to list')
    .addOption(campOption())
    .action(
      action(async ([id], o, g) => {
        const { client, camp } = await ctx(g, o)
        const body: Record<string, unknown> = {}
        if (o.article !== undefined) body.article = o.article
        if (o.quantity !== undefined) body.quantity = o.quantity === '' ? null : Number(o.quantity)
        if (o.unit !== undefined) body.unit = o.unit || null
        if (o.list) body.materialList = client.iri(`material_lists/${(await resolveMaterialList(client, camp, o.list as string)).id}`)
        const res = await client.patch(`material_items/${idFromIri(id as string)}`, body)
        if (reportDryRun(client)) return
        printResult('Updated material item', toMaterialItem(res) as unknown as Record<string, unknown>)
      }),
    )

  mat
    .command('delete <item>')
    .alias('rm')
    .description('Delete a material item (by id)')
    .action(
      action(async ([id], _o, g) => {
        const client = await getClient(g)
        if (!client.dryRun) await confirm(`Delete material item ${id}?`, g.yes)
        await client.delete(`material_items/${idFromIri(id as string)}`)
        if (reportDryRun(client)) return
        printResult('Deleted material item', { ok: true, deleted: id })
      }),
    )
}

function registerChecklists(program: Command) {
  const cl = program.command('checklist').alias('checklists').description('Checklisten (e.g. J+S Ausbildungsziele)')

  cl.command('list')
    .alias('ls')
    .description('List checklists of the camp')
    .addOption(campOption())
    .option('--prototypes', 'list checklist templates instead')
    .action(
      action(async (_a, o, g) => {
        const client = await getClient(g)
        const rows = o.prototypes
          ? (await client.list('checklists', { isPrototype: 'true' })).map(toChecklist)
          : await listChecklists(client, await resolveCamp(client, o.camp as string | undefined))
        printList(rows, [
          { key: 'id', header: 'ID' },
          { key: 'name', header: 'NAME' },
        ])
      }),
    )

  cl.command('show <checklist>')
    .description('Show a checklist as a tree')
    .addOption(campOption())
    .action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o)
        const c = await resolveChecklist(client, camp, ref as string)
        const items = (await client.list(`checklists/${c.id}/checklist_items`)).map(toChecklistItem)
        if (out.json) return printJson({ ...c, items })
        const walk = (parent: string | null, depth: number) => {
          for (const it of items.filter((i) => i.parentId === parent).sort((a, b) => a.position - b.position)) {
            process.stdout.write(`${'  '.repeat(depth)}- ${it.text}  [${it.id}]\n`)
            walk(it.id, depth + 1)
          }
        }
        process.stdout.write(`${c.name}\n`)
        walk(null, 0)
      }),
    )

  cl.command('create <name>')
    .description('Create a checklist (optionally copied from a template)')
    .addOption(campOption())
    .option('--copy-from <checklist>', 'checklist id to copy (e.g. a template from --prototypes)')
    .action(
      action(async ([name], o, g) => {
        const { client, camp } = await ctx(g, o)
        const res = await client.post('checklists', {
          camp: campIri(client, camp),
          name,
          ...(o.copyFrom ? { copyChecklistSource: client.iri(`checklists/${idFromIri(o.copyFrom as string)}`) } : {}),
        })
        if (reportDryRun(client)) return
        printResult(`Created checklist ${name}`, toChecklist(res) as unknown as Record<string, unknown>)
      }),
    )

  cl.command('delete <checklist>')
    .alias('rm')
    .addOption(campOption())
    .action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o)
        const c = await resolveChecklist(client, camp, ref as string)
        if (!client.dryRun) await confirm(`Delete checklist ${c.name}?`, g.yes)
        await client.delete(`checklists/${c.id}`)
        if (reportDryRun(client)) return
        printResult(`Deleted checklist ${c.name}`, { ok: true, deleted: c.id })
      }),
    )

  cl.command('add-item <checklist> <text>')
    .description('Add an item (optionally below a parent item)')
    .addOption(campOption())
    .option('--parent <item>', 'parent item id')
    .option('--position <n>', 'position', '0')
    .action(
      action(async ([ref, text], o, g) => {
        const { client, camp } = await ctx(g, o)
        const c = await resolveChecklist(client, camp, ref as string)
        const res = await client.post('checklist_items', {
          checklist: client.iri(`checklists/${c.id}`),
          text,
          position: Number(o.position),
          ...(o.parent ? { parent: client.iri(`checklist_items/${idFromIri(o.parent as string)}`) } : {}),
        })
        if (reportDryRun(client)) return
        printResult(`Added "${text}"`, toChecklistItem(res) as unknown as Record<string, unknown>)
      }),
    )

  cl.command('delete-item <item>')
    .description('Delete a checklist item (by id)')
    .action(
      action(async ([id], _o, g) => {
        const client = await getClient(g)
        if (!client.dryRun) await confirm(`Delete checklist item ${id}?`, g.yes)
        await client.delete(`checklist_items/${idFromIri(id as string)}`)
        if (reportDryRun(client)) return
        printResult('Deleted checklist item', { ok: true, deleted: id })
      }),
    )

  examples(
    cl
      .command('check <activity> <item...>')
      .description('Tick checklist items for an activity (needs a Checklist block in the activity)')
      .addOption(campOption())
      .option('--uncheck', 'untick instead')
      .action(
        action(async ([ref, items], o, g) => {
          const { client, camp } = await ctx(g, o)
          const a = await resolveActivity(client, camp, ref as string)
          const node = (await activityNodes(client, a)).find((n) => n.kind === 'checklist_nodes')
          if (!node) throw new EcampError('not_found', `${a.title} has no Checklist block`, { hint: `ecamp content add ${a.id} Checklist` })
          const ids = (items as string[]).map((i) => idFromIri(i)!)
          await client.patch(node.iri, o.uncheck ? { removeChecklistItemIds: ids } : { addChecklistItemIds: ids })
          if (reportDryRun(client)) return
          printResult(`${o.uncheck ? 'Unticked' : 'Ticked'} ${ids.length} item(s) for ${a.title}`, { ok: true, activityId: a.id, nodeId: node.id, items: ids })
        }),
      ),
    ['ecamp checklist check 2.3 1a2b3c4d5e6f'],
  )
}

function registerComments(program: Command) {
  const cm = program.command('comment').alias('comments').description('Kommentare on activities')
  cm.command('list <activity>')
    .alias('ls')
    .addOption(campOption())
    .action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o)
        const a = await resolveActivity(client, camp, ref as string)
        const [raw, cols] = await Promise.all([client.list(`activities/${a.id}/comments`), listCollaborators(client, camp)])
        const cs = raw.map(toComment).map((c) => {
          const col = cols.find((x) => x.id === c.author || x.userId === c.author)
          return { ...c, author: col?.name ?? c.author }
        })
        printList(
          cs.map((c) => ({ ...c, text: c.textHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() })),
          [
            { key: 'createTime', header: 'TIME' },
            { key: 'author', header: 'AUTHOR' },
            { key: 'text', header: 'TEXT', width: 80 },
          ],
          { empty: 'No comments.' },
        )
      }),
    )
  cm.command('add <activity> <text>')
    .addOption(campOption())
    .action(
      action(async ([ref, text], o, g) => {
        const { client, camp } = await ctx(g, o)
        const a = await resolveActivity(client, camp, ref as string)
        const res = await client.post('comments', { camp: campIri(client, camp), activity: client.iri(`activities/${a.id}`), textHtml: textToHtml(text as string) })
        if (reportDryRun(client)) return
        printResult(`Comment added to ${a.title}`, toComment(res) as unknown as Record<string, unknown>)
      }),
    )
  cm.command('delete <comment>')
    .alias('rm')
    .action(
      action(async ([id], _o, g) => {
        const client = await getClient(g)
        if (!client.dryRun) await confirm(`Delete comment ${id}?`, g.yes)
        await client.delete(`comments/${idFromIri(id as string)}`)
        if (reportDryRun(client)) return
        printResult('Deleted comment', { ok: true, deleted: id })
      }),
    )
}
