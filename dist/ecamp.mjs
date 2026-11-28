#!/usr/bin/env node
import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/commander/lib/error.js
var require_error = __commonJS({
  "node_modules/commander/lib/error.js"(exports) {
    var CommanderError2 = class extends Error {
      /**
       * Constructs the CommanderError class
       * @param {number} exitCode suggested exit code which could be used with process.exit
       * @param {string} code an id string representing the error
       * @param {string} message human-readable description of the error
       */
      constructor(exitCode, code, message) {
        super(message);
        Error.captureStackTrace(this, this.constructor);
        this.name = this.constructor.name;
        this.code = code;
        this.exitCode = exitCode;
        this.nestedError = void 0;
      }
    };
    var InvalidArgumentError2 = class extends CommanderError2 {
      /**
       * Constructs the InvalidArgumentError class
       * @param {string} [message] explanation of why argument is invalid
       */
      constructor(message) {
        super(1, "commander.invalidArgument", message);
        Error.captureStackTrace(this, this.constructor);
        this.name = this.constructor.name;
      }
    };
    exports.CommanderError = CommanderError2;
    exports.InvalidArgumentError = InvalidArgumentError2;
  }
});

// node_modules/commander/lib/argument.js
var require_argument = __commonJS({
  "node_modules/commander/lib/argument.js"(exports) {
    var { InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var Argument2 = class {
      /**
       * Initialize a new command argument with the given name and description.
       * The default is that the argument is required, and you can explicitly
       * indicate this with <> around the name. Put [] around the name for an optional argument.
       *
       * @param {string} name
       * @param {string} [description]
       */
      constructor(name, description) {
        this.description = description || "";
        this.variadic = false;
        this.parseArg = void 0;
        this.defaultValue = void 0;
        this.defaultValueDescription = void 0;
        this.argChoices = void 0;
        switch (name[0]) {
          case "<":
            this.required = true;
            this._name = name.slice(1, -1);
            break;
          case "[":
            this.required = false;
            this._name = name.slice(1, -1);
            break;
          default:
            this.required = true;
            this._name = name;
            break;
        }
        if (this._name.endsWith("...")) {
          this.variadic = true;
          this._name = this._name.slice(0, -3);
        }
      }
      /**
       * Return argument name.
       *
       * @return {string}
       */
      name() {
        return this._name;
      }
      /**
       * @package
       */
      _collectValue(value, previous) {
        if (previous === this.defaultValue || !Array.isArray(previous)) {
          return [value];
        }
        previous.push(value);
        return previous;
      }
      /**
       * Set the default value, and optionally supply the description to be displayed in the help.
       *
       * @param {*} value
       * @param {string} [description]
       * @return {Argument}
       */
      default(value, description) {
        this.defaultValue = value;
        this.defaultValueDescription = description;
        return this;
      }
      /**
       * Set the custom handler for processing CLI command arguments into argument values.
       *
       * @param {Function} [fn]
       * @return {Argument}
       */
      argParser(fn) {
        this.parseArg = fn;
        return this;
      }
      /**
       * Only allow argument value to be one of choices.
       *
       * @param {string[]} values
       * @return {Argument}
       */
      choices(values) {
        this.argChoices = values.slice();
        this.parseArg = (arg, previous) => {
          if (!this.argChoices.includes(arg)) {
            throw new InvalidArgumentError2(
              `Allowed choices are ${this.argChoices.join(", ")}.`
            );
          }
          if (this.variadic) {
            return this._collectValue(arg, previous);
          }
          return arg;
        };
        return this;
      }
      /**
       * Make argument required.
       *
       * @returns {Argument}
       */
      argRequired() {
        this.required = true;
        return this;
      }
      /**
       * Make argument optional.
       *
       * @returns {Argument}
       */
      argOptional() {
        this.required = false;
        return this;
      }
    };
    function humanReadableArgName(arg) {
      const nameOutput = arg.name() + (arg.variadic === true ? "..." : "");
      return arg.required ? "<" + nameOutput + ">" : "[" + nameOutput + "]";
    }
    exports.Argument = Argument2;
    exports.humanReadableArgName = humanReadableArgName;
  }
});

// node_modules/commander/lib/help.js
var require_help = __commonJS({
  "node_modules/commander/lib/help.js"(exports) {
    var { humanReadableArgName } = require_argument();
    var Help2 = class {
      constructor() {
        this.helpWidth = void 0;
        this.minWidthToWrap = 40;
        this.sortSubcommands = false;
        this.sortOptions = false;
        this.showGlobalOptions = false;
      }
      /**
       * prepareContext is called by Commander after applying overrides from `Command.configureHelp()`
       * and just before calling `formatHelp()`.
       *
       * Commander just uses the helpWidth and the rest is provided for optional use by more complex subclasses.
       *
       * @param {{ error?: boolean, helpWidth?: number, outputHasColors?: boolean }} contextOptions
       */
      prepareContext(contextOptions) {
        this.helpWidth = this.helpWidth ?? contextOptions.helpWidth ?? 80;
      }
      /**
       * Get an array of the visible subcommands. Includes a placeholder for the implicit help command, if there is one.
       *
       * @param {Command} cmd
       * @returns {Command[]}
       */
      visibleCommands(cmd) {
        const visibleCommands = cmd.commands.filter((cmd2) => !cmd2._hidden);
        const helpCommand = cmd._getHelpCommand();
        if (helpCommand && !helpCommand._hidden) {
          visibleCommands.push(helpCommand);
        }
        if (this.sortSubcommands) {
          visibleCommands.sort((a, b) => {
            return a.name().localeCompare(b.name());
          });
        }
        return visibleCommands;
      }
      /**
       * Compare options for sort.
       *
       * @param {Option} a
       * @param {Option} b
       * @returns {number}
       */
      compareOptions(a, b) {
        const getSortKey = (option) => {
          return option.short ? option.short.replace(/^-/, "") : option.long.replace(/^--/, "");
        };
        return getSortKey(a).localeCompare(getSortKey(b));
      }
      /**
       * Get an array of the visible options. Includes a placeholder for the implicit help option, if there is one.
       *
       * @param {Command} cmd
       * @returns {Option[]}
       */
      visibleOptions(cmd) {
        const visibleOptions = cmd.options.filter((option) => !option.hidden);
        const helpOption = cmd._getHelpOption();
        if (helpOption && !helpOption.hidden) {
          const removeShort = helpOption.short && cmd._findOption(helpOption.short);
          const removeLong = helpOption.long && cmd._findOption(helpOption.long);
          if (!removeShort && !removeLong) {
            visibleOptions.push(helpOption);
          } else if (helpOption.long && !removeLong) {
            visibleOptions.push(
              cmd.createOption(helpOption.long, helpOption.description)
            );
          } else if (helpOption.short && !removeShort) {
            visibleOptions.push(
              cmd.createOption(helpOption.short, helpOption.description)
            );
          }
        }
        if (this.sortOptions) {
          visibleOptions.sort(this.compareOptions);
        }
        return visibleOptions;
      }
      /**
       * Get an array of the visible global options. (Not including help.)
       *
       * @param {Command} cmd
       * @returns {Option[]}
       */
      visibleGlobalOptions(cmd) {
        if (!this.showGlobalOptions) return [];
        const globalOptions = [];
        for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
          const visibleOptions = ancestorCmd.options.filter(
            (option) => !option.hidden
          );
          globalOptions.push(...visibleOptions);
        }
        if (this.sortOptions) {
          globalOptions.sort(this.compareOptions);
        }
        return globalOptions;
      }
      /**
       * Get an array of the arguments if any have a description.
       *
       * @param {Command} cmd
       * @returns {Argument[]}
       */
      visibleArguments(cmd) {
        if (cmd._argsDescription) {
          cmd.registeredArguments.forEach((argument) => {
            argument.description = argument.description || cmd._argsDescription[argument.name()] || "";
          });
        }
        if (cmd.registeredArguments.find((argument) => argument.description)) {
          return cmd.registeredArguments;
        }
        return [];
      }
      /**
       * Get the command term to show in the list of subcommands.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      subcommandTerm(cmd) {
        const args = cmd.registeredArguments.map((arg) => humanReadableArgName(arg)).join(" ");
        return cmd._name + (cmd._aliases[0] ? "|" + cmd._aliases[0] : "") + (cmd.options.length ? " [options]" : "") + // simplistic check for non-help option
        (args ? " " + args : "");
      }
      /**
       * Get the option term to show in the list of options.
       *
       * @param {Option} option
       * @returns {string}
       */
      optionTerm(option) {
        return option.flags;
      }
      /**
       * Get the argument term to show in the list of arguments.
       *
       * @param {Argument} argument
       * @returns {string}
       */
      argumentTerm(argument) {
        return argument.name();
      }
      /**
       * Get the longest command term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestSubcommandTermLength(cmd, helper) {
        return helper.visibleCommands(cmd).reduce((max, command) => {
          return Math.max(
            max,
            this.displayWidth(
              helper.styleSubcommandTerm(helper.subcommandTerm(command))
            )
          );
        }, 0);
      }
      /**
       * Get the longest option term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestOptionTermLength(cmd, helper) {
        return helper.visibleOptions(cmd).reduce((max, option) => {
          return Math.max(
            max,
            this.displayWidth(helper.styleOptionTerm(helper.optionTerm(option)))
          );
        }, 0);
      }
      /**
       * Get the longest global option term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestGlobalOptionTermLength(cmd, helper) {
        return helper.visibleGlobalOptions(cmd).reduce((max, option) => {
          return Math.max(
            max,
            this.displayWidth(helper.styleOptionTerm(helper.optionTerm(option)))
          );
        }, 0);
      }
      /**
       * Get the longest argument term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestArgumentTermLength(cmd, helper) {
        return helper.visibleArguments(cmd).reduce((max, argument) => {
          return Math.max(
            max,
            this.displayWidth(
              helper.styleArgumentTerm(helper.argumentTerm(argument))
            )
          );
        }, 0);
      }
      /**
       * Get the command usage to be displayed at the top of the built-in help.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      commandUsage(cmd) {
        let cmdName = cmd._name;
        if (cmd._aliases[0]) {
          cmdName = cmdName + "|" + cmd._aliases[0];
        }
        let ancestorCmdNames = "";
        for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
          ancestorCmdNames = ancestorCmd.name() + " " + ancestorCmdNames;
        }
        return ancestorCmdNames + cmdName + " " + cmd.usage();
      }
      /**
       * Get the description for the command.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      commandDescription(cmd) {
        return cmd.description();
      }
      /**
       * Get the subcommand summary to show in the list of subcommands.
       * (Fallback to description for backwards compatibility.)
       *
       * @param {Command} cmd
       * @returns {string}
       */
      subcommandDescription(cmd) {
        return cmd.summary() || cmd.description();
      }
      /**
       * Get the option description to show in the list of options.
       *
       * @param {Option} option
       * @return {string}
       */
      optionDescription(option) {
        const extraInfo = [];
        if (option.argChoices) {
          extraInfo.push(
            // use stringify to match the display of the default value
            `choices: ${option.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`
          );
        }
        if (option.defaultValue !== void 0) {
          const showDefault = option.required || option.optional || option.isBoolean() && typeof option.defaultValue === "boolean";
          if (showDefault) {
            extraInfo.push(
              `default: ${option.defaultValueDescription || JSON.stringify(option.defaultValue)}`
            );
          }
        }
        if (option.presetArg !== void 0 && option.optional) {
          extraInfo.push(`preset: ${JSON.stringify(option.presetArg)}`);
        }
        if (option.envVar !== void 0) {
          extraInfo.push(`env: ${option.envVar}`);
        }
        if (extraInfo.length > 0) {
          const extraDescription = `(${extraInfo.join(", ")})`;
          if (option.description) {
            return `${option.description} ${extraDescription}`;
          }
          return extraDescription;
        }
        return option.description;
      }
      /**
       * Get the argument description to show in the list of arguments.
       *
       * @param {Argument} argument
       * @return {string}
       */
      argumentDescription(argument) {
        const extraInfo = [];
        if (argument.argChoices) {
          extraInfo.push(
            // use stringify to match the display of the default value
            `choices: ${argument.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`
          );
        }
        if (argument.defaultValue !== void 0) {
          extraInfo.push(
            `default: ${argument.defaultValueDescription || JSON.stringify(argument.defaultValue)}`
          );
        }
        if (extraInfo.length > 0) {
          const extraDescription = `(${extraInfo.join(", ")})`;
          if (argument.description) {
            return `${argument.description} ${extraDescription}`;
          }
          return extraDescription;
        }
        return argument.description;
      }
      /**
       * Format a list of items, given a heading and an array of formatted items.
       *
       * @param {string} heading
       * @param {string[]} items
       * @param {Help} helper
       * @returns string[]
       */
      formatItemList(heading, items, helper) {
        if (items.length === 0) return [];
        return [helper.styleTitle(heading), ...items, ""];
      }
      /**
       * Group items by their help group heading.
       *
       * @param {Command[] | Option[]} unsortedItems
       * @param {Command[] | Option[]} visibleItems
       * @param {Function} getGroup
       * @returns {Map<string, Command[] | Option[]>}
       */
      groupItems(unsortedItems, visibleItems, getGroup) {
        const result = /* @__PURE__ */ new Map();
        unsortedItems.forEach((item) => {
          const group = getGroup(item);
          if (!result.has(group)) result.set(group, []);
        });
        visibleItems.forEach((item) => {
          const group = getGroup(item);
          if (!result.has(group)) {
            result.set(group, []);
          }
          result.get(group).push(item);
        });
        return result;
      }
      /**
       * Generate the built-in help text.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {string}
       */
      formatHelp(cmd, helper) {
        const termWidth = helper.padWidth(cmd, helper);
        const helpWidth = helper.helpWidth ?? 80;
        function callFormatItem(term, description) {
          return helper.formatItem(term, termWidth, description, helper);
        }
        let output = [
          `${helper.styleTitle("Usage:")} ${helper.styleUsage(helper.commandUsage(cmd))}`,
          ""
        ];
        const commandDescription = helper.commandDescription(cmd);
        if (commandDescription.length > 0) {
          output = output.concat([
            helper.boxWrap(
              helper.styleCommandDescription(commandDescription),
              helpWidth
            ),
            ""
          ]);
        }
        const argumentList = helper.visibleArguments(cmd).map((argument) => {
          return callFormatItem(
            helper.styleArgumentTerm(helper.argumentTerm(argument)),
            helper.styleArgumentDescription(helper.argumentDescription(argument))
          );
        });
        output = output.concat(
          this.formatItemList("Arguments:", argumentList, helper)
        );
        const optionGroups = this.groupItems(
          cmd.options,
          helper.visibleOptions(cmd),
          (option) => option.helpGroupHeading ?? "Options:"
        );
        optionGroups.forEach((options, group) => {
          const optionList = options.map((option) => {
            return callFormatItem(
              helper.styleOptionTerm(helper.optionTerm(option)),
              helper.styleOptionDescription(helper.optionDescription(option))
            );
          });
          output = output.concat(this.formatItemList(group, optionList, helper));
        });
        if (helper.showGlobalOptions) {
          const globalOptionList = helper.visibleGlobalOptions(cmd).map((option) => {
            return callFormatItem(
              helper.styleOptionTerm(helper.optionTerm(option)),
              helper.styleOptionDescription(helper.optionDescription(option))
            );
          });
          output = output.concat(
            this.formatItemList("Global Options:", globalOptionList, helper)
          );
        }
        const commandGroups = this.groupItems(
          cmd.commands,
          helper.visibleCommands(cmd),
          (sub) => sub.helpGroup() || "Commands:"
        );
        commandGroups.forEach((commands, group) => {
          const commandList = commands.map((sub) => {
            return callFormatItem(
              helper.styleSubcommandTerm(helper.subcommandTerm(sub)),
              helper.styleSubcommandDescription(helper.subcommandDescription(sub))
            );
          });
          output = output.concat(this.formatItemList(group, commandList, helper));
        });
        return output.join("\n");
      }
      /**
       * Return display width of string, ignoring ANSI escape sequences. Used in padding and wrapping calculations.
       *
       * @param {string} str
       * @returns {number}
       */
      displayWidth(str2) {
        return stripColor(str2).length;
      }
      /**
       * Style the title for displaying in the help. Called with 'Usage:', 'Options:', etc.
       *
       * @param {string} str
       * @returns {string}
       */
      styleTitle(str2) {
        return str2;
      }
      styleUsage(str2) {
        return str2.split(" ").map((word) => {
          if (word === "[options]") return this.styleOptionText(word);
          if (word === "[command]") return this.styleSubcommandText(word);
          if (word[0] === "[" || word[0] === "<")
            return this.styleArgumentText(word);
          return this.styleCommandText(word);
        }).join(" ");
      }
      styleCommandDescription(str2) {
        return this.styleDescriptionText(str2);
      }
      styleOptionDescription(str2) {
        return this.styleDescriptionText(str2);
      }
      styleSubcommandDescription(str2) {
        return this.styleDescriptionText(str2);
      }
      styleArgumentDescription(str2) {
        return this.styleDescriptionText(str2);
      }
      styleDescriptionText(str2) {
        return str2;
      }
      styleOptionTerm(str2) {
        return this.styleOptionText(str2);
      }
      styleSubcommandTerm(str2) {
        return str2.split(" ").map((word) => {
          if (word === "[options]") return this.styleOptionText(word);
          if (word[0] === "[" || word[0] === "<")
            return this.styleArgumentText(word);
          return this.styleSubcommandText(word);
        }).join(" ");
      }
      styleArgumentTerm(str2) {
        return this.styleArgumentText(str2);
      }
      styleOptionText(str2) {
        return str2;
      }
      styleArgumentText(str2) {
        return str2;
      }
      styleSubcommandText(str2) {
        return str2;
      }
      styleCommandText(str2) {
        return str2;
      }
      /**
       * Calculate the pad width from the maximum term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      padWidth(cmd, helper) {
        return Math.max(
          helper.longestOptionTermLength(cmd, helper),
          helper.longestGlobalOptionTermLength(cmd, helper),
          helper.longestSubcommandTermLength(cmd, helper),
          helper.longestArgumentTermLength(cmd, helper)
        );
      }
      /**
       * Detect manually wrapped and indented strings by checking for line break followed by whitespace.
       *
       * @param {string} str
       * @returns {boolean}
       */
      preformatted(str2) {
        return /\n[^\S\r\n]/.test(str2);
      }
      /**
       * Format the "item", which consists of a term and description. Pad the term and wrap the description, indenting the following lines.
       *
       * So "TTT", 5, "DDD DDDD DD DDD" might be formatted for this.helpWidth=17 like so:
       *   TTT  DDD DDDD
       *        DD DDD
       *
       * @param {string} term
       * @param {number} termWidth
       * @param {string} description
       * @param {Help} helper
       * @returns {string}
       */
      formatItem(term, termWidth, description, helper) {
        const itemIndent = 2;
        const itemIndentStr = " ".repeat(itemIndent);
        if (!description) return itemIndentStr + term;
        const paddedTerm = term.padEnd(
          termWidth + term.length - helper.displayWidth(term)
        );
        const spacerWidth = 2;
        const helpWidth = this.helpWidth ?? 80;
        const remainingWidth = helpWidth - termWidth - spacerWidth - itemIndent;
        let formattedDescription;
        if (remainingWidth < this.minWidthToWrap || helper.preformatted(description)) {
          formattedDescription = description;
        } else {
          const wrappedDescription = helper.boxWrap(description, remainingWidth);
          formattedDescription = wrappedDescription.replace(
            /\n/g,
            "\n" + " ".repeat(termWidth + spacerWidth)
          );
        }
        return itemIndentStr + paddedTerm + " ".repeat(spacerWidth) + formattedDescription.replace(/\n/g, `
${itemIndentStr}`);
      }
      /**
       * Wrap a string at whitespace, preserving existing line breaks.
       * Wrapping is skipped if the width is less than `minWidthToWrap`.
       *
       * @param {string} str
       * @param {number} width
       * @returns {string}
       */
      boxWrap(str2, width) {
        if (width < this.minWidthToWrap) return str2;
        const rawLines = str2.split(/\r\n|\n/);
        const chunkPattern = /[\s]*[^\s]+/g;
        const wrappedLines = [];
        rawLines.forEach((line) => {
          const chunks = line.match(chunkPattern);
          if (chunks === null) {
            wrappedLines.push("");
            return;
          }
          let sumChunks = [chunks.shift()];
          let sumWidth = this.displayWidth(sumChunks[0]);
          chunks.forEach((chunk) => {
            const visibleWidth = this.displayWidth(chunk);
            if (sumWidth + visibleWidth <= width) {
              sumChunks.push(chunk);
              sumWidth += visibleWidth;
              return;
            }
            wrappedLines.push(sumChunks.join(""));
            const nextChunk = chunk.trimStart();
            sumChunks = [nextChunk];
            sumWidth = this.displayWidth(nextChunk);
          });
          wrappedLines.push(sumChunks.join(""));
        });
        return wrappedLines.join("\n");
      }
    };
    function stripColor(str2) {
      const sgrPattern = /\x1b\[\d*(;\d*)*m/g;
      return str2.replace(sgrPattern, "");
    }
    exports.Help = Help2;
    exports.stripColor = stripColor;
  }
});

// node_modules/commander/lib/option.js
var require_option = __commonJS({
  "node_modules/commander/lib/option.js"(exports) {
    var { InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var Option2 = class {
      /**
       * Initialize a new `Option` with the given `flags` and `description`.
       *
       * @param {string} flags
       * @param {string} [description]
       */
      constructor(flags, description) {
        this.flags = flags;
        this.description = description || "";
        this.required = flags.includes("<");
        this.optional = flags.includes("[");
        this.variadic = /\w\.\.\.[>\]]$/.test(flags);
        this.mandatory = false;
        const optionFlags = splitOptionFlags(flags);
        this.short = optionFlags.shortFlag;
        this.long = optionFlags.longFlag;
        this.negate = false;
        if (this.long) {
          this.negate = this.long.startsWith("--no-");
        }
        this.defaultValue = void 0;
        this.defaultValueDescription = void 0;
        this.presetArg = void 0;
        this.envVar = void 0;
        this.parseArg = void 0;
        this.hidden = false;
        this.argChoices = void 0;
        this.conflictsWith = [];
        this.implied = void 0;
        this.helpGroupHeading = void 0;
      }
      /**
       * Set the default value, and optionally supply the description to be displayed in the help.
       *
       * @param {*} value
       * @param {string} [description]
       * @return {Option}
       */
      default(value, description) {
        this.defaultValue = value;
        this.defaultValueDescription = description;
        return this;
      }
      /**
       * Preset to use when option used without option-argument, especially optional but also boolean and negated.
       * The custom processing (parseArg) is called.
       *
       * @example
       * new Option('--color').default('GREYSCALE').preset('RGB');
       * new Option('--donate [amount]').preset('20').argParser(parseFloat);
       *
       * @param {*} arg
       * @return {Option}
       */
      preset(arg) {
        this.presetArg = arg;
        return this;
      }
      /**
       * Add option name(s) that conflict with this option.
       * An error will be displayed if conflicting options are found during parsing.
       *
       * @example
       * new Option('--rgb').conflicts('cmyk');
       * new Option('--js').conflicts(['ts', 'jsx']);
       *
       * @param {(string | string[])} names
       * @return {Option}
       */
      conflicts(names) {
        this.conflictsWith = this.conflictsWith.concat(names);
        return this;
      }
      /**
       * Specify implied option values for when this option is set and the implied options are not.
       *
       * The custom processing (parseArg) is not called on the implied values.
       *
       * @example
       * program
       *   .addOption(new Option('--log', 'write logging information to file'))
       *   .addOption(new Option('--trace', 'log extra details').implies({ log: 'trace.txt' }));
       *
       * @param {object} impliedOptionValues
       * @return {Option}
       */
      implies(impliedOptionValues) {
        let newImplied = impliedOptionValues;
        if (typeof impliedOptionValues === "string") {
          newImplied = { [impliedOptionValues]: true };
        }
        this.implied = Object.assign(this.implied || {}, newImplied);
        return this;
      }
      /**
       * Set environment variable to check for option value.
       *
       * An environment variable is only used if when processed the current option value is
       * undefined, or the source of the current value is 'default' or 'config' or 'env'.
       *
       * @param {string} name
       * @return {Option}
       */
      env(name) {
        this.envVar = name;
        return this;
      }
      /**
       * Set the custom handler for processing CLI option arguments into option values.
       *
       * @param {Function} [fn]
       * @return {Option}
       */
      argParser(fn) {
        this.parseArg = fn;
        return this;
      }
      /**
       * Whether the option is mandatory and must have a value after parsing.
       *
       * @param {boolean} [mandatory=true]
       * @return {Option}
       */
      makeOptionMandatory(mandatory = true) {
        this.mandatory = !!mandatory;
        return this;
      }
      /**
       * Hide option in help.
       *
       * @param {boolean} [hide=true]
       * @return {Option}
       */
      hideHelp(hide = true) {
        this.hidden = !!hide;
        return this;
      }
      /**
       * @package
       */
      _collectValue(value, previous) {
        if (previous === this.defaultValue || !Array.isArray(previous)) {
          return [value];
        }
        previous.push(value);
        return previous;
      }
      /**
       * Only allow option value to be one of choices.
       *
       * @param {string[]} values
       * @return {Option}
       */
      choices(values) {
        this.argChoices = values.slice();
        this.parseArg = (arg, previous) => {
          if (!this.argChoices.includes(arg)) {
            throw new InvalidArgumentError2(
              `Allowed choices are ${this.argChoices.join(", ")}.`
            );
          }
          if (this.variadic) {
            return this._collectValue(arg, previous);
          }
          return arg;
        };
        return this;
      }
      /**
       * Return option name.
       *
       * @return {string}
       */
      name() {
        if (this.long) {
          return this.long.replace(/^--/, "");
        }
        return this.short.replace(/^-/, "");
      }
      /**
       * Return option name, in a camelcase format that can be used
       * as an object attribute key.
       *
       * @return {string}
       */
      attributeName() {
        if (this.negate) {
          return camelcase(this.name().replace(/^no-/, ""));
        }
        return camelcase(this.name());
      }
      /**
       * Set the help group heading.
       *
       * @param {string} heading
       * @return {Option}
       */
      helpGroup(heading) {
        this.helpGroupHeading = heading;
        return this;
      }
      /**
       * Check if `arg` matches the short or long flag.
       *
       * @param {string} arg
       * @return {boolean}
       * @package
       */
      is(arg) {
        return this.short === arg || this.long === arg;
      }
      /**
       * Return whether a boolean option.
       *
       * Options are one of boolean, negated, required argument, or optional argument.
       *
       * @return {boolean}
       * @package
       */
      isBoolean() {
        return !this.required && !this.optional && !this.negate;
      }
    };
    var DualOptions = class {
      /**
       * @param {Option[]} options
       */
      constructor(options) {
        this.positiveOptions = /* @__PURE__ */ new Map();
        this.negativeOptions = /* @__PURE__ */ new Map();
        this.dualOptions = /* @__PURE__ */ new Set();
        options.forEach((option) => {
          if (option.negate) {
            this.negativeOptions.set(option.attributeName(), option);
          } else {
            this.positiveOptions.set(option.attributeName(), option);
          }
        });
        this.negativeOptions.forEach((value, key) => {
          if (this.positiveOptions.has(key)) {
            this.dualOptions.add(key);
          }
        });
      }
      /**
       * Did the value come from the option, and not from possible matching dual option?
       *
       * @param {*} value
       * @param {Option} option
       * @returns {boolean}
       */
      valueFromOption(value, option) {
        const optionKey = option.attributeName();
        if (!this.dualOptions.has(optionKey)) return true;
        const preset = this.negativeOptions.get(optionKey).presetArg;
        const negativeValue = preset !== void 0 ? preset : false;
        return option.negate === (negativeValue === value);
      }
    };
    function camelcase(str2) {
      return str2.split("-").reduce((str3, word) => {
        return str3 + word[0].toUpperCase() + word.slice(1);
      });
    }
    function splitOptionFlags(flags) {
      let shortFlag;
      let longFlag;
      const shortFlagExp = /^-[^-]$/;
      const longFlagExp = /^--[^-]/;
      const flagParts = flags.split(/[ |,]+/).concat("guard");
      if (shortFlagExp.test(flagParts[0])) shortFlag = flagParts.shift();
      if (longFlagExp.test(flagParts[0])) longFlag = flagParts.shift();
      if (!shortFlag && shortFlagExp.test(flagParts[0]))
        shortFlag = flagParts.shift();
      if (!shortFlag && longFlagExp.test(flagParts[0])) {
        shortFlag = longFlag;
        longFlag = flagParts.shift();
      }
      if (flagParts[0].startsWith("-")) {
        const unsupportedFlag = flagParts[0];
        const baseError = `option creation failed due to '${unsupportedFlag}' in option flags '${flags}'`;
        if (/^-[^-][^-]/.test(unsupportedFlag))
          throw new Error(
            `${baseError}
- a short flag is a single dash and a single character
  - either use a single dash and a single character (for a short flag)
  - or use a double dash for a long option (and can have two, like '--ws, --workspace')`
          );
        if (shortFlagExp.test(unsupportedFlag))
          throw new Error(`${baseError}
- too many short flags`);
        if (longFlagExp.test(unsupportedFlag))
          throw new Error(`${baseError}
- too many long flags`);
        throw new Error(`${baseError}
- unrecognised flag format`);
      }
      if (shortFlag === void 0 && longFlag === void 0)
        throw new Error(
          `option creation failed due to no flags found in '${flags}'.`
        );
      return { shortFlag, longFlag };
    }
    exports.Option = Option2;
    exports.DualOptions = DualOptions;
  }
});

// node_modules/commander/lib/suggestSimilar.js
var require_suggestSimilar = __commonJS({
  "node_modules/commander/lib/suggestSimilar.js"(exports) {
    var maxDistance = 3;
    function editDistance(a, b) {
      if (Math.abs(a.length - b.length) > maxDistance)
        return Math.max(a.length, b.length);
      const d = [];
      for (let i = 0; i <= a.length; i++) {
        d[i] = [i];
      }
      for (let j = 0; j <= b.length; j++) {
        d[0][j] = j;
      }
      for (let j = 1; j <= b.length; j++) {
        for (let i = 1; i <= a.length; i++) {
          let cost = 1;
          if (a[i - 1] === b[j - 1]) {
            cost = 0;
          } else {
            cost = 1;
          }
          d[i][j] = Math.min(
            d[i - 1][j] + 1,
            // deletion
            d[i][j - 1] + 1,
            // insertion
            d[i - 1][j - 1] + cost
            // substitution
          );
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
            d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
          }
        }
      }
      return d[a.length][b.length];
    }
    function suggestSimilar(word, candidates) {
      if (!candidates || candidates.length === 0) return "";
      candidates = Array.from(new Set(candidates));
      const searchingOptions = word.startsWith("--");
      if (searchingOptions) {
        word = word.slice(2);
        candidates = candidates.map((candidate) => candidate.slice(2));
      }
      let similar = [];
      let bestDistance = maxDistance;
      const minSimilarity = 0.4;
      candidates.forEach((candidate) => {
        if (candidate.length <= 1) return;
        const distance = editDistance(word, candidate);
        const length = Math.max(word.length, candidate.length);
        const similarity = (length - distance) / length;
        if (similarity > minSimilarity) {
          if (distance < bestDistance) {
            bestDistance = distance;
            similar = [candidate];
          } else if (distance === bestDistance) {
            similar.push(candidate);
          }
        }
      });
      similar.sort((a, b) => a.localeCompare(b));
      if (searchingOptions) {
        similar = similar.map((candidate) => `--${candidate}`);
      }
      if (similar.length > 1) {
        return `
(Did you mean one of ${similar.join(", ")}?)`;
      }
      if (similar.length === 1) {
        return `
(Did you mean ${similar[0]}?)`;
      }
      return "";
    }
    exports.suggestSimilar = suggestSimilar;
  }
});

// node_modules/commander/lib/command.js
var require_command = __commonJS({
  "node_modules/commander/lib/command.js"(exports) {
    var EventEmitter = __require("node:events").EventEmitter;
    var childProcess = __require("node:child_process");
    var path = __require("node:path");
    var fs = __require("node:fs");
    var process2 = __require("node:process");
    var { Argument: Argument2, humanReadableArgName } = require_argument();
    var { CommanderError: CommanderError2 } = require_error();
    var { Help: Help2, stripColor } = require_help();
    var { Option: Option2, DualOptions } = require_option();
    var { suggestSimilar } = require_suggestSimilar();
    var Command3 = class _Command extends EventEmitter {
      /**
       * Initialize a new `Command`.
       *
       * @param {string} [name]
       */
      constructor(name) {
        super();
        this.commands = [];
        this.options = [];
        this.parent = null;
        this._allowUnknownOption = false;
        this._allowExcessArguments = false;
        this.registeredArguments = [];
        this._args = this.registeredArguments;
        this.args = [];
        this.rawArgs = [];
        this.processedArgs = [];
        this._scriptPath = null;
        this._name = name || "";
        this._optionValues = {};
        this._optionValueSources = {};
        this._storeOptionsAsProperties = false;
        this._actionHandler = null;
        this._executableHandler = false;
        this._executableFile = null;
        this._executableDir = null;
        this._defaultCommandName = null;
        this._exitCallback = null;
        this._aliases = [];
        this._combineFlagAndOptionalValue = true;
        this._description = "";
        this._summary = "";
        this._argsDescription = void 0;
        this._enablePositionalOptions = false;
        this._passThroughOptions = false;
        this._lifeCycleHooks = {};
        this._showHelpAfterError = false;
        this._showSuggestionAfterError = true;
        this._savedState = null;
        this._outputConfiguration = {
          writeOut: (str2) => process2.stdout.write(str2),
          writeErr: (str2) => process2.stderr.write(str2),
          outputError: (str2, write) => write(str2),
          getOutHelpWidth: () => process2.stdout.isTTY ? process2.stdout.columns : void 0,
          getErrHelpWidth: () => process2.stderr.isTTY ? process2.stderr.columns : void 0,
          getOutHasColors: () => useColor() ?? (process2.stdout.isTTY && process2.stdout.hasColors?.()),
          getErrHasColors: () => useColor() ?? (process2.stderr.isTTY && process2.stderr.hasColors?.()),
          stripColor: (str2) => stripColor(str2)
        };
        this._hidden = false;
        this._helpOption = void 0;
        this._addImplicitHelpCommand = void 0;
        this._helpCommand = void 0;
        this._helpConfiguration = {};
        this._helpGroupHeading = void 0;
        this._defaultCommandGroup = void 0;
        this._defaultOptionGroup = void 0;
      }
      /**
       * Copy settings that are useful to have in common across root command and subcommands.
       *
       * (Used internally when adding a command using `.command()` so subcommands inherit parent settings.)
       *
       * @param {Command} sourceCommand
       * @return {Command} `this` command for chaining
       */
      copyInheritedSettings(sourceCommand) {
        this._outputConfiguration = sourceCommand._outputConfiguration;
        this._helpOption = sourceCommand._helpOption;
        this._helpCommand = sourceCommand._helpCommand;
        this._helpConfiguration = sourceCommand._helpConfiguration;
        this._exitCallback = sourceCommand._exitCallback;
        this._storeOptionsAsProperties = sourceCommand._storeOptionsAsProperties;
        this._combineFlagAndOptionalValue = sourceCommand._combineFlagAndOptionalValue;
        this._allowExcessArguments = sourceCommand._allowExcessArguments;
        this._enablePositionalOptions = sourceCommand._enablePositionalOptions;
        this._showHelpAfterError = sourceCommand._showHelpAfterError;
        this._showSuggestionAfterError = sourceCommand._showSuggestionAfterError;
        return this;
      }
      /**
       * @returns {Command[]}
       * @private
       */
      _getCommandAndAncestors() {
        const result = [];
        for (let command = this; command; command = command.parent) {
          result.push(command);
        }
        return result;
      }
      /**
       * Define a command.
       *
       * There are two styles of command: pay attention to where to put the description.
       *
       * @example
       * // Command implemented using action handler (description is supplied separately to `.command`)
       * program
       *   .command('clone <source> [destination]')
       *   .description('clone a repository into a newly created directory')
       *   .action((source, destination) => {
       *     console.log('clone command called');
       *   });
       *
       * // Command implemented using separate executable file (description is second parameter to `.command`)
       * program
       *   .command('start <service>', 'start named service')
       *   .command('stop [service]', 'stop named service, or all if no name supplied');
       *
       * @param {string} nameAndArgs - command name and arguments, args are `<required>` or `[optional]` and last may also be `variadic...`
       * @param {(object | string)} [actionOptsOrExecDesc] - configuration options (for action), or description (for executable)
       * @param {object} [execOpts] - configuration options (for executable)
       * @return {Command} returns new command for action handler, or `this` for executable command
       */
      command(nameAndArgs, actionOptsOrExecDesc, execOpts) {
        let desc = actionOptsOrExecDesc;
        let opts = execOpts;
        if (typeof desc === "object" && desc !== null) {
          opts = desc;
          desc = null;
        }
        opts = opts || {};
        const [, name, args] = nameAndArgs.match(/([^ ]+) *(.*)/);
        const cmd = this.createCommand(name);
        if (desc) {
          cmd.description(desc);
          cmd._executableHandler = true;
        }
        if (opts.isDefault) this._defaultCommandName = cmd._name;
        cmd._hidden = !!(opts.noHelp || opts.hidden);
        cmd._executableFile = opts.executableFile || null;
        if (args) cmd.arguments(args);
        this._registerCommand(cmd);
        cmd.parent = this;
        cmd.copyInheritedSettings(this);
        if (desc) return this;
        return cmd;
      }
      /**
       * Factory routine to create a new unattached command.
       *
       * See .command() for creating an attached subcommand, which uses this routine to
       * create the command. You can override createCommand to customise subcommands.
       *
       * @param {string} [name]
       * @return {Command} new command
       */
      createCommand(name) {
        return new _Command(name);
      }
      /**
       * You can customise the help with a subclass of Help by overriding createHelp,
       * or by overriding Help properties using configureHelp().
       *
       * @return {Help}
       */
      createHelp() {
        return Object.assign(new Help2(), this.configureHelp());
      }
      /**
       * You can customise the help by overriding Help properties using configureHelp(),
       * or with a subclass of Help by overriding createHelp().
       *
       * @param {object} [configuration] - configuration options
       * @return {(Command | object)} `this` command for chaining, or stored configuration
       */
      configureHelp(configuration) {
        if (configuration === void 0) return this._helpConfiguration;
        this._helpConfiguration = configuration;
        return this;
      }
      /**
       * The default output goes to stdout and stderr. You can customise this for special
       * applications. You can also customise the display of errors by overriding outputError.
       *
       * The configuration properties are all functions:
       *
       *     // change how output being written, defaults to stdout and stderr
       *     writeOut(str)
       *     writeErr(str)
       *     // change how output being written for errors, defaults to writeErr
       *     outputError(str, write) // used for displaying errors and not used for displaying help
       *     // specify width for wrapping help
       *     getOutHelpWidth()
       *     getErrHelpWidth()
       *     // color support, currently only used with Help
       *     getOutHasColors()
       *     getErrHasColors()
       *     stripColor() // used to remove ANSI escape codes if output does not have colors
       *
       * @param {object} [configuration] - configuration options
       * @return {(Command | object)} `this` command for chaining, or stored configuration
       */
      configureOutput(configuration) {
        if (configuration === void 0) return this._outputConfiguration;
        this._outputConfiguration = {
          ...this._outputConfiguration,
          ...configuration
        };
        return this;
      }
      /**
       * Display the help or a custom message after an error occurs.
       *
       * @param {(boolean|string)} [displayHelp]
       * @return {Command} `this` command for chaining
       */
      showHelpAfterError(displayHelp = true) {
        if (typeof displayHelp !== "string") displayHelp = !!displayHelp;
        this._showHelpAfterError = displayHelp;
        return this;
      }
      /**
       * Display suggestion of similar commands for unknown commands, or options for unknown options.
       *
       * @param {boolean} [displaySuggestion]
       * @return {Command} `this` command for chaining
       */
      showSuggestionAfterError(displaySuggestion = true) {
        this._showSuggestionAfterError = !!displaySuggestion;
        return this;
      }
      /**
       * Add a prepared subcommand.
       *
       * See .command() for creating an attached subcommand which inherits settings from its parent.
       *
       * @param {Command} cmd - new subcommand
       * @param {object} [opts] - configuration options
       * @return {Command} `this` command for chaining
       */
      addCommand(cmd, opts) {
        if (!cmd._name) {
          throw new Error(`Command passed to .addCommand() must have a name
- specify the name in Command constructor or using .name()`);
        }
        opts = opts || {};
        if (opts.isDefault) this._defaultCommandName = cmd._name;
        if (opts.noHelp || opts.hidden) cmd._hidden = true;
        this._registerCommand(cmd);
        cmd.parent = this;
        cmd._checkForBrokenPassThrough();
        return this;
      }
      /**
       * Factory routine to create a new unattached argument.
       *
       * See .argument() for creating an attached argument, which uses this routine to
       * create the argument. You can override createArgument to return a custom argument.
       *
       * @param {string} name
       * @param {string} [description]
       * @return {Argument} new argument
       */
      createArgument(name, description) {
        return new Argument2(name, description);
      }
      /**
       * Define argument syntax for command.
       *
       * The default is that the argument is required, and you can explicitly
       * indicate this with <> around the name. Put [] around the name for an optional argument.
       *
       * @example
       * program.argument('<input-file>');
       * program.argument('[output-file]');
       *
       * @param {string} name
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom argument processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      argument(name, description, parseArg, defaultValue) {
        const argument = this.createArgument(name, description);
        if (typeof parseArg === "function") {
          argument.default(defaultValue).argParser(parseArg);
        } else {
          argument.default(parseArg);
        }
        this.addArgument(argument);
        return this;
      }
      /**
       * Define argument syntax for command, adding multiple at once (without descriptions).
       *
       * See also .argument().
       *
       * @example
       * program.arguments('<cmd> [env]');
       *
       * @param {string} names
       * @return {Command} `this` command for chaining
       */
      arguments(names) {
        names.trim().split(/ +/).forEach((detail) => {
          this.argument(detail);
        });
        return this;
      }
      /**
       * Define argument syntax for command, adding a prepared argument.
       *
       * @param {Argument} argument
       * @return {Command} `this` command for chaining
       */
      addArgument(argument) {
        const previousArgument = this.registeredArguments.slice(-1)[0];
        if (previousArgument?.variadic) {
          throw new Error(
            `only the last argument can be variadic '${previousArgument.name()}'`
          );
        }
        if (argument.required && argument.defaultValue !== void 0 && argument.parseArg === void 0) {
          throw new Error(
            `a default value for a required argument is never used: '${argument.name()}'`
          );
        }
        this.registeredArguments.push(argument);
        return this;
      }
      /**
       * Customise or override default help command. By default a help command is automatically added if your command has subcommands.
       *
       * @example
       *    program.helpCommand('help [cmd]');
       *    program.helpCommand('help [cmd]', 'show help');
       *    program.helpCommand(false); // suppress default help command
       *    program.helpCommand(true); // add help command even if no subcommands
       *
       * @param {string|boolean} enableOrNameAndArgs - enable with custom name and/or arguments, or boolean to override whether added
       * @param {string} [description] - custom description
       * @return {Command} `this` command for chaining
       */
      helpCommand(enableOrNameAndArgs, description) {
        if (typeof enableOrNameAndArgs === "boolean") {
          this._addImplicitHelpCommand = enableOrNameAndArgs;
          if (enableOrNameAndArgs && this._defaultCommandGroup) {
            this._initCommandGroup(this._getHelpCommand());
          }
          return this;
        }
        const nameAndArgs = enableOrNameAndArgs ?? "help [command]";
        const [, helpName, helpArgs] = nameAndArgs.match(/([^ ]+) *(.*)/);
        const helpDescription = description ?? "display help for command";
        const helpCommand = this.createCommand(helpName);
        helpCommand.helpOption(false);
        if (helpArgs) helpCommand.arguments(helpArgs);
        if (helpDescription) helpCommand.description(helpDescription);
        this._addImplicitHelpCommand = true;
        this._helpCommand = helpCommand;
        if (enableOrNameAndArgs || description) this._initCommandGroup(helpCommand);
        return this;
      }
      /**
       * Add prepared custom help command.
       *
       * @param {(Command|string|boolean)} helpCommand - custom help command, or deprecated enableOrNameAndArgs as for `.helpCommand()`
       * @param {string} [deprecatedDescription] - deprecated custom description used with custom name only
       * @return {Command} `this` command for chaining
       */
      addHelpCommand(helpCommand, deprecatedDescription) {
        if (typeof helpCommand !== "object") {
          this.helpCommand(helpCommand, deprecatedDescription);
          return this;
        }
        this._addImplicitHelpCommand = true;
        this._helpCommand = helpCommand;
        this._initCommandGroup(helpCommand);
        return this;
      }
      /**
       * Lazy create help command.
       *
       * @return {(Command|null)}
       * @package
       */
      _getHelpCommand() {
        const hasImplicitHelpCommand = this._addImplicitHelpCommand ?? (this.commands.length && !this._actionHandler && !this._findCommand("help"));
        if (hasImplicitHelpCommand) {
          if (this._helpCommand === void 0) {
            this.helpCommand(void 0, void 0);
          }
          return this._helpCommand;
        }
        return null;
      }
      /**
       * Add hook for life cycle event.
       *
       * @param {string} event
       * @param {Function} listener
       * @return {Command} `this` command for chaining
       */
      hook(event, listener) {
        const allowedValues = ["preSubcommand", "preAction", "postAction"];
        if (!allowedValues.includes(event)) {
          throw new Error(`Unexpected value for event passed to hook : '${event}'.
Expecting one of '${allowedValues.join("', '")}'`);
        }
        if (this._lifeCycleHooks[event]) {
          this._lifeCycleHooks[event].push(listener);
        } else {
          this._lifeCycleHooks[event] = [listener];
        }
        return this;
      }
      /**
       * Register callback to use as replacement for calling process.exit.
       *
       * @param {Function} [fn] optional callback which will be passed a CommanderError, defaults to throwing
       * @return {Command} `this` command for chaining
       */
      exitOverride(fn) {
        if (fn) {
          this._exitCallback = fn;
        } else {
          this._exitCallback = (err) => {
            if (err.code !== "commander.executeSubCommandAsync") {
              throw err;
            } else {
            }
          };
        }
        return this;
      }
      /**
       * Call process.exit, and _exitCallback if defined.
       *
       * @param {number} exitCode exit code for using with process.exit
       * @param {string} code an id string representing the error
       * @param {string} message human-readable description of the error
       * @return never
       * @private
       */
      _exit(exitCode, code, message) {
        if (this._exitCallback) {
          this._exitCallback(new CommanderError2(exitCode, code, message));
        }
        process2.exit(exitCode);
      }
      /**
       * Register callback `fn` for the command.
       *
       * @example
       * program
       *   .command('serve')
       *   .description('start service')
       *   .action(function() {
       *      // do work here
       *   });
       *
       * @param {Function} fn
       * @return {Command} `this` command for chaining
       */
      action(fn) {
        const listener = (args) => {
          const expectedArgsCount = this.registeredArguments.length;
          const actionArgs = args.slice(0, expectedArgsCount);
          if (this._storeOptionsAsProperties) {
            actionArgs[expectedArgsCount] = this;
          } else {
            actionArgs[expectedArgsCount] = this.opts();
          }
          actionArgs.push(this);
          return fn.apply(this, actionArgs);
        };
        this._actionHandler = listener;
        return this;
      }
      /**
       * Factory routine to create a new unattached option.
       *
       * See .option() for creating an attached option, which uses this routine to
       * create the option. You can override createOption to return a custom option.
       *
       * @param {string} flags
       * @param {string} [description]
       * @return {Option} new option
       */
      createOption(flags, description) {
        return new Option2(flags, description);
      }
      /**
       * Wrap parseArgs to catch 'commander.invalidArgument'.
       *
       * @param {(Option | Argument)} target
       * @param {string} value
       * @param {*} previous
       * @param {string} invalidArgumentMessage
       * @private
       */
      _callParseArg(target, value, previous, invalidArgumentMessage) {
        try {
          return target.parseArg(value, previous);
        } catch (err) {
          if (err.code === "commander.invalidArgument") {
            const message = `${invalidArgumentMessage} ${err.message}`;
            this.error(message, { exitCode: err.exitCode, code: err.code });
          }
          throw err;
        }
      }
      /**
       * Check for option flag conflicts.
       * Register option if no conflicts found, or throw on conflict.
       *
       * @param {Option} option
       * @private
       */
      _registerOption(option) {
        const matchingOption = option.short && this._findOption(option.short) || option.long && this._findOption(option.long);
        if (matchingOption) {
          const matchingFlag = option.long && this._findOption(option.long) ? option.long : option.short;
          throw new Error(`Cannot add option '${option.flags}'${this._name && ` to command '${this._name}'`} due to conflicting flag '${matchingFlag}'
-  already used by option '${matchingOption.flags}'`);
        }
        this._initOptionGroup(option);
        this.options.push(option);
      }
      /**
       * Check for command name and alias conflicts with existing commands.
       * Register command if no conflicts found, or throw on conflict.
       *
       * @param {Command} command
       * @private
       */
      _registerCommand(command) {
        const knownBy = (cmd) => {
          return [cmd.name()].concat(cmd.aliases());
        };
        const alreadyUsed = knownBy(command).find(
          (name) => this._findCommand(name)
        );
        if (alreadyUsed) {
          const existingCmd = knownBy(this._findCommand(alreadyUsed)).join("|");
          const newCmd = knownBy(command).join("|");
          throw new Error(
            `cannot add command '${newCmd}' as already have command '${existingCmd}'`
          );
        }
        this._initCommandGroup(command);
        this.commands.push(command);
      }
      /**
       * Add an option.
       *
       * @param {Option} option
       * @return {Command} `this` command for chaining
       */
      addOption(option) {
        this._registerOption(option);
        const oname = option.name();
        const name = option.attributeName();
        if (option.negate) {
          const positiveLongFlag = option.long.replace(/^--no-/, "--");
          if (!this._findOption(positiveLongFlag)) {
            this.setOptionValueWithSource(
              name,
              option.defaultValue === void 0 ? true : option.defaultValue,
              "default"
            );
          }
        } else if (option.defaultValue !== void 0) {
          this.setOptionValueWithSource(name, option.defaultValue, "default");
        }
        const handleOptionValue = (val, invalidValueMessage, valueSource) => {
          if (val == null && option.presetArg !== void 0) {
            val = option.presetArg;
          }
          const oldValue = this.getOptionValue(name);
          if (val !== null && option.parseArg) {
            val = this._callParseArg(option, val, oldValue, invalidValueMessage);
          } else if (val !== null && option.variadic) {
            val = option._collectValue(val, oldValue);
          }
          if (val == null) {
            if (option.negate) {
              val = false;
            } else if (option.isBoolean() || option.optional) {
              val = true;
            } else {
              val = "";
            }
          }
          this.setOptionValueWithSource(name, val, valueSource);
        };
        this.on("option:" + oname, (val) => {
          const invalidValueMessage = `error: option '${option.flags}' argument '${val}' is invalid.`;
          handleOptionValue(val, invalidValueMessage, "cli");
        });
        if (option.envVar) {
          this.on("optionEnv:" + oname, (val) => {
            const invalidValueMessage = `error: option '${option.flags}' value '${val}' from env '${option.envVar}' is invalid.`;
            handleOptionValue(val, invalidValueMessage, "env");
          });
        }
        return this;
      }
      /**
       * Internal implementation shared by .option() and .requiredOption()
       *
       * @return {Command} `this` command for chaining
       * @private
       */
      _optionEx(config, flags, description, fn, defaultValue) {
        if (typeof flags === "object" && flags instanceof Option2) {
          throw new Error(
            "To add an Option object use addOption() instead of option() or requiredOption()"
          );
        }
        const option = this.createOption(flags, description);
        option.makeOptionMandatory(!!config.mandatory);
        if (typeof fn === "function") {
          option.default(defaultValue).argParser(fn);
        } else if (fn instanceof RegExp) {
          const regex = fn;
          fn = (val, def) => {
            const m = regex.exec(val);
            return m ? m[0] : def;
          };
          option.default(defaultValue).argParser(fn);
        } else {
          option.default(fn);
        }
        return this.addOption(option);
      }
      /**
       * Define option with `flags`, `description`, and optional argument parsing function or `defaultValue` or both.
       *
       * The `flags` string contains the short and/or long flags, separated by comma, a pipe or space. A required
       * option-argument is indicated by `<>` and an optional option-argument by `[]`.
       *
       * See the README for more details, and see also addOption() and requiredOption().
       *
       * @example
       * program
       *     .option('-p, --pepper', 'add pepper')
       *     .option('--pt, --pizza-type <TYPE>', 'type of pizza') // required option-argument
       *     .option('-c, --cheese [CHEESE]', 'add extra cheese', 'mozzarella') // optional option-argument with default
       *     .option('-t, --tip <VALUE>', 'add tip to purchase cost', parseFloat) // custom parse function
       *
       * @param {string} flags
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom option processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      option(flags, description, parseArg, defaultValue) {
        return this._optionEx({}, flags, description, parseArg, defaultValue);
      }
      /**
       * Add a required option which must have a value after parsing. This usually means
       * the option must be specified on the command line. (Otherwise the same as .option().)
       *
       * The `flags` string contains the short and/or long flags, separated by comma, a pipe or space.
       *
       * @param {string} flags
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom option processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      requiredOption(flags, description, parseArg, defaultValue) {
        return this._optionEx(
          { mandatory: true },
          flags,
          description,
          parseArg,
          defaultValue
        );
      }
      /**
       * Alter parsing of short flags with optional values.
       *
       * @example
       * // for `.option('-f,--flag [value]'):
       * program.combineFlagAndOptionalValue(true);  // `-f80` is treated like `--flag=80`, this is the default behaviour
       * program.combineFlagAndOptionalValue(false) // `-fb` is treated like `-f -b`
       *
       * @param {boolean} [combine] - if `true` or omitted, an optional value can be specified directly after the flag.
       * @return {Command} `this` command for chaining
       */
      combineFlagAndOptionalValue(combine = true) {
        this._combineFlagAndOptionalValue = !!combine;
        return this;
      }
      /**
       * Allow unknown options on the command line.
       *
       * @param {boolean} [allowUnknown] - if `true` or omitted, no error will be thrown for unknown options.
       * @return {Command} `this` command for chaining
       */
      allowUnknownOption(allowUnknown = true) {
        this._allowUnknownOption = !!allowUnknown;
        return this;
      }
      /**
       * Allow excess command-arguments on the command line. Pass false to make excess arguments an error.
       *
       * @param {boolean} [allowExcess] - if `true` or omitted, no error will be thrown for excess arguments.
       * @return {Command} `this` command for chaining
       */
      allowExcessArguments(allowExcess = true) {
        this._allowExcessArguments = !!allowExcess;
        return this;
      }
      /**
       * Enable positional options. Positional means global options are specified before subcommands which lets
       * subcommands reuse the same option names, and also enables subcommands to turn on passThroughOptions.
       * The default behaviour is non-positional and global options may appear anywhere on the command line.
       *
       * @param {boolean} [positional]
       * @return {Command} `this` command for chaining
       */
      enablePositionalOptions(positional = true) {
        this._enablePositionalOptions = !!positional;
        return this;
      }
      /**
       * Pass through options that come after command-arguments rather than treat them as command-options,
       * so actual command-options come before command-arguments. Turning this on for a subcommand requires
       * positional options to have been enabled on the program (parent commands).
       * The default behaviour is non-positional and options may appear before or after command-arguments.
       *
       * @param {boolean} [passThrough] for unknown options.
       * @return {Command} `this` command for chaining
       */
      passThroughOptions(passThrough = true) {
        this._passThroughOptions = !!passThrough;
        this._checkForBrokenPassThrough();
        return this;
      }
      /**
       * @private
       */
      _checkForBrokenPassThrough() {
        if (this.parent && this._passThroughOptions && !this.parent._enablePositionalOptions) {
          throw new Error(
            `passThroughOptions cannot be used for '${this._name}' without turning on enablePositionalOptions for parent command(s)`
          );
        }
      }
      /**
       * Whether to store option values as properties on command object,
       * or store separately (specify false). In both cases the option values can be accessed using .opts().
       *
       * @param {boolean} [storeAsProperties=true]
       * @return {Command} `this` command for chaining
       */
      storeOptionsAsProperties(storeAsProperties = true) {
        if (this.options.length) {
          throw new Error("call .storeOptionsAsProperties() before adding options");
        }
        if (Object.keys(this._optionValues).length) {
          throw new Error(
            "call .storeOptionsAsProperties() before setting option values"
          );
        }
        this._storeOptionsAsProperties = !!storeAsProperties;
        return this;
      }
      /**
       * Retrieve option value.
       *
       * @param {string} key
       * @return {object} value
       */
      getOptionValue(key) {
        if (this._storeOptionsAsProperties) {
          return this[key];
        }
        return this._optionValues[key];
      }
      /**
       * Store option value.
       *
       * @param {string} key
       * @param {object} value
       * @return {Command} `this` command for chaining
       */
      setOptionValue(key, value) {
        return this.setOptionValueWithSource(key, value, void 0);
      }
      /**
       * Store option value and where the value came from.
       *
       * @param {string} key
       * @param {object} value
       * @param {string} source - expected values are default/config/env/cli/implied
       * @return {Command} `this` command for chaining
       */
      setOptionValueWithSource(key, value, source) {
        if (this._storeOptionsAsProperties) {
          this[key] = value;
        } else {
          this._optionValues[key] = value;
        }
        this._optionValueSources[key] = source;
        return this;
      }
      /**
       * Get source of option value.
       * Expected values are default | config | env | cli | implied
       *
       * @param {string} key
       * @return {string}
       */
      getOptionValueSource(key) {
        return this._optionValueSources[key];
      }
      /**
       * Get source of option value. See also .optsWithGlobals().
       * Expected values are default | config | env | cli | implied
       *
       * @param {string} key
       * @return {string}
       */
      getOptionValueSourceWithGlobals(key) {
        let source;
        this._getCommandAndAncestors().forEach((cmd) => {
          if (cmd.getOptionValueSource(key) !== void 0) {
            source = cmd.getOptionValueSource(key);
          }
        });
        return source;
      }
      /**
       * Get user arguments from implied or explicit arguments.
       * Side-effects: set _scriptPath if args included script. Used for default program name, and subcommand searches.
       *
       * @private
       */
      _prepareUserArgs(argv, parseOptions) {
        if (argv !== void 0 && !Array.isArray(argv)) {
          throw new Error("first parameter to parse must be array or undefined");
        }
        parseOptions = parseOptions || {};
        if (argv === void 0 && parseOptions.from === void 0) {
          if (process2.versions?.electron) {
            parseOptions.from = "electron";
          }
          const execArgv = process2.execArgv ?? [];
          if (execArgv.includes("-e") || execArgv.includes("--eval") || execArgv.includes("-p") || execArgv.includes("--print")) {
            parseOptions.from = "eval";
          }
        }
        if (argv === void 0) {
          argv = process2.argv;
        }
        this.rawArgs = argv.slice();
        let userArgs;
        switch (parseOptions.from) {
          case void 0:
          case "node":
            this._scriptPath = argv[1];
            userArgs = argv.slice(2);
            break;
          case "electron":
            if (process2.defaultApp) {
              this._scriptPath = argv[1];
              userArgs = argv.slice(2);
            } else {
              userArgs = argv.slice(1);
            }
            break;
          case "user":
            userArgs = argv.slice(0);
            break;
          case "eval":
            userArgs = argv.slice(1);
            break;
          default:
            throw new Error(
              `unexpected parse option { from: '${parseOptions.from}' }`
            );
        }
        if (!this._name && this._scriptPath)
          this.nameFromFilename(this._scriptPath);
        this._name = this._name || "program";
        return userArgs;
      }
      /**
       * Parse `argv`, setting options and invoking commands when defined.
       *
       * Use parseAsync instead of parse if any of your action handlers are async.
       *
       * Call with no parameters to parse `process.argv`. Detects Electron and special node options like `node --eval`. Easy mode!
       *
       * Or call with an array of strings to parse, and optionally where the user arguments start by specifying where the arguments are `from`:
       * - `'node'`: default, `argv[0]` is the application and `argv[1]` is the script being run, with user arguments after that
       * - `'electron'`: `argv[0]` is the application and `argv[1]` varies depending on whether the electron application is packaged
       * - `'user'`: just user arguments
       *
       * @example
       * program.parse(); // parse process.argv and auto-detect electron and special node flags
       * program.parse(process.argv); // assume argv[0] is app and argv[1] is script
       * program.parse(my-args, { from: 'user' }); // just user supplied arguments, nothing special about argv[0]
       *
       * @param {string[]} [argv] - optional, defaults to process.argv
       * @param {object} [parseOptions] - optionally specify style of options with from: node/user/electron
       * @param {string} [parseOptions.from] - where the args are from: 'node', 'user', 'electron'
       * @return {Command} `this` command for chaining
       */
      parse(argv, parseOptions) {
        this._prepareForParse();
        const userArgs = this._prepareUserArgs(argv, parseOptions);
        this._parseCommand([], userArgs);
        return this;
      }
      /**
       * Parse `argv`, setting options and invoking commands when defined.
       *
       * Call with no parameters to parse `process.argv`. Detects Electron and special node options like `node --eval`. Easy mode!
       *
       * Or call with an array of strings to parse, and optionally where the user arguments start by specifying where the arguments are `from`:
       * - `'node'`: default, `argv[0]` is the application and `argv[1]` is the script being run, with user arguments after that
       * - `'electron'`: `argv[0]` is the application and `argv[1]` varies depending on whether the electron application is packaged
       * - `'user'`: just user arguments
       *
       * @example
       * await program.parseAsync(); // parse process.argv and auto-detect electron and special node flags
       * await program.parseAsync(process.argv); // assume argv[0] is app and argv[1] is script
       * await program.parseAsync(my-args, { from: 'user' }); // just user supplied arguments, nothing special about argv[0]
       *
       * @param {string[]} [argv]
       * @param {object} [parseOptions]
       * @param {string} parseOptions.from - where the args are from: 'node', 'user', 'electron'
       * @return {Promise}
       */
      async parseAsync(argv, parseOptions) {
        this._prepareForParse();
        const userArgs = this._prepareUserArgs(argv, parseOptions);
        await this._parseCommand([], userArgs);
        return this;
      }
      _prepareForParse() {
        if (this._savedState === null) {
          this.saveStateBeforeParse();
        } else {
          this.restoreStateBeforeParse();
        }
      }
      /**
       * Called the first time parse is called to save state and allow a restore before subsequent calls to parse.
       * Not usually called directly, but available for subclasses to save their custom state.
       *
       * This is called in a lazy way. Only commands used in parsing chain will have state saved.
       */
      saveStateBeforeParse() {
        this._savedState = {
          // name is stable if supplied by author, but may be unspecified for root command and deduced during parsing
          _name: this._name,
          // option values before parse have default values (including false for negated options)
          // shallow clones
          _optionValues: { ...this._optionValues },
          _optionValueSources: { ...this._optionValueSources }
        };
      }
      /**
       * Restore state before parse for calls after the first.
       * Not usually called directly, but available for subclasses to save their custom state.
       *
       * This is called in a lazy way. Only commands used in parsing chain will have state restored.
       */
      restoreStateBeforeParse() {
        if (this._storeOptionsAsProperties)
          throw new Error(`Can not call parse again when storeOptionsAsProperties is true.
- either make a new Command for each call to parse, or stop storing options as properties`);
        this._name = this._savedState._name;
        this._scriptPath = null;
        this.rawArgs = [];
        this._optionValues = { ...this._savedState._optionValues };
        this._optionValueSources = { ...this._savedState._optionValueSources };
        this.args = [];
        this.processedArgs = [];
      }
      /**
       * Throw if expected executable is missing. Add lots of help for author.
       *
       * @param {string} executableFile
       * @param {string} executableDir
       * @param {string} subcommandName
       */
      _checkForMissingExecutable(executableFile, executableDir, subcommandName) {
        if (fs.existsSync(executableFile)) return;
        const executableDirMessage = executableDir ? `searched for local subcommand relative to directory '${executableDir}'` : "no directory for search for local subcommand, use .executableDir() to supply a custom directory";
        const executableMissing = `'${executableFile}' does not exist
 - if '${subcommandName}' is not meant to be an executable command, remove description parameter from '.command()' and use '.description()' instead
 - if the default executable name is not suitable, use the executableFile option to supply a custom name or path
 - ${executableDirMessage}`;
        throw new Error(executableMissing);
      }
      /**
       * Execute a sub-command executable.
       *
       * @private
       */
      _executeSubCommand(subcommand, args) {
        args = args.slice();
        let launchWithNode = false;
        const sourceExt = [".js", ".ts", ".tsx", ".mjs", ".cjs"];
        function findFile(baseDir, baseName) {
          const localBin = path.resolve(baseDir, baseName);
          if (fs.existsSync(localBin)) return localBin;
          if (sourceExt.includes(path.extname(baseName))) return void 0;
          const foundExt = sourceExt.find(
            (ext) => fs.existsSync(`${localBin}${ext}`)
          );
          if (foundExt) return `${localBin}${foundExt}`;
          return void 0;
        }
        this._checkForMissingMandatoryOptions();
        this._checkForConflictingOptions();
        let executableFile = subcommand._executableFile || `${this._name}-${subcommand._name}`;
        let executableDir = this._executableDir || "";
        if (this._scriptPath) {
          let resolvedScriptPath;
          try {
            resolvedScriptPath = fs.realpathSync(this._scriptPath);
          } catch {
            resolvedScriptPath = this._scriptPath;
          }
          executableDir = path.resolve(
            path.dirname(resolvedScriptPath),
            executableDir
          );
        }
        if (executableDir) {
          let localFile = findFile(executableDir, executableFile);
          if (!localFile && !subcommand._executableFile && this._scriptPath) {
            const legacyName = path.basename(
              this._scriptPath,
              path.extname(this._scriptPath)
            );
            if (legacyName !== this._name) {
              localFile = findFile(
                executableDir,
                `${legacyName}-${subcommand._name}`
              );
            }
          }
          executableFile = localFile || executableFile;
        }
        launchWithNode = sourceExt.includes(path.extname(executableFile));
        let proc;
        if (process2.platform !== "win32") {
          if (launchWithNode) {
            args.unshift(executableFile);
            args = incrementNodeInspectorPort(process2.execArgv).concat(args);
            proc = childProcess.spawn(process2.argv[0], args, { stdio: "inherit" });
          } else {
            proc = childProcess.spawn(executableFile, args, { stdio: "inherit" });
          }
        } else {
          this._checkForMissingExecutable(
            executableFile,
            executableDir,
            subcommand._name
          );
          args.unshift(executableFile);
          args = incrementNodeInspectorPort(process2.execArgv).concat(args);
          proc = childProcess.spawn(process2.execPath, args, { stdio: "inherit" });
        }
        if (!proc.killed) {
          const signals = ["SIGUSR1", "SIGUSR2", "SIGTERM", "SIGINT", "SIGHUP"];
          signals.forEach((signal) => {
            process2.on(signal, () => {
              if (proc.killed === false && proc.exitCode === null) {
                proc.kill(signal);
              }
            });
          });
        }
        const exitCallback = this._exitCallback;
        proc.on("close", (code) => {
          code = code ?? 1;
          if (!exitCallback) {
            process2.exit(code);
          } else {
            exitCallback(
              new CommanderError2(
                code,
                "commander.executeSubCommandAsync",
                "(close)"
              )
            );
          }
        });
        proc.on("error", (err) => {
          if (err.code === "ENOENT") {
            this._checkForMissingExecutable(
              executableFile,
              executableDir,
              subcommand._name
            );
          } else if (err.code === "EACCES") {
            throw new Error(`'${executableFile}' not executable`);
          }
          if (!exitCallback) {
            process2.exit(1);
          } else {
            const wrappedError = new CommanderError2(
              1,
              "commander.executeSubCommandAsync",
              "(error)"
            );
            wrappedError.nestedError = err;
            exitCallback(wrappedError);
          }
        });
        this.runningCommand = proc;
      }
      /**
       * @private
       */
      _dispatchSubcommand(commandName, operands, unknown) {
        const subCommand = this._findCommand(commandName);
        if (!subCommand) this.help({ error: true });
        subCommand._prepareForParse();
        let promiseChain;
        promiseChain = this._chainOrCallSubCommandHook(
          promiseChain,
          subCommand,
          "preSubcommand"
        );
        promiseChain = this._chainOrCall(promiseChain, () => {
          if (subCommand._executableHandler) {
            this._executeSubCommand(subCommand, operands.concat(unknown));
          } else {
            return subCommand._parseCommand(operands, unknown);
          }
        });
        return promiseChain;
      }
      /**
       * Invoke help directly if possible, or dispatch if necessary.
       * e.g. help foo
       *
       * @private
       */
      _dispatchHelpCommand(subcommandName) {
        if (!subcommandName) {
          this.help();
        }
        const subCommand = this._findCommand(subcommandName);
        if (subCommand && !subCommand._executableHandler) {
          subCommand.help();
        }
        return this._dispatchSubcommand(
          subcommandName,
          [],
          [this._getHelpOption()?.long ?? this._getHelpOption()?.short ?? "--help"]
        );
      }
      /**
       * Check this.args against expected this.registeredArguments.
       *
       * @private
       */
      _checkNumberOfArguments() {
        this.registeredArguments.forEach((arg, i) => {
          if (arg.required && this.args[i] == null) {
            this.missingArgument(arg.name());
          }
        });
        if (this.registeredArguments.length > 0 && this.registeredArguments[this.registeredArguments.length - 1].variadic) {
          return;
        }
        if (this.args.length > this.registeredArguments.length) {
          this._excessArguments(this.args);
        }
      }
      /**
       * Process this.args using this.registeredArguments and save as this.processedArgs!
       *
       * @private
       */
      _processArguments() {
        const myParseArg = (argument, value, previous) => {
          let parsedValue = value;
          if (value !== null && argument.parseArg) {
            const invalidValueMessage = `error: command-argument value '${value}' is invalid for argument '${argument.name()}'.`;
            parsedValue = this._callParseArg(
              argument,
              value,
              previous,
              invalidValueMessage
            );
          }
          return parsedValue;
        };
        this._checkNumberOfArguments();
        const processedArgs = [];
        this.registeredArguments.forEach((declaredArg, index) => {
          let value = declaredArg.defaultValue;
          if (declaredArg.variadic) {
            if (index < this.args.length) {
              value = this.args.slice(index);
              if (declaredArg.parseArg) {
                value = value.reduce((processed, v) => {
                  return myParseArg(declaredArg, v, processed);
                }, declaredArg.defaultValue);
              }
            } else if (value === void 0) {
              value = [];
            }
          } else if (index < this.args.length) {
            value = this.args[index];
            if (declaredArg.parseArg) {
              value = myParseArg(declaredArg, value, declaredArg.defaultValue);
            }
          }
          processedArgs[index] = value;
        });
        this.processedArgs = processedArgs;
      }
      /**
       * Once we have a promise we chain, but call synchronously until then.
       *
       * @param {(Promise|undefined)} promise
       * @param {Function} fn
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCall(promise, fn) {
        if (promise?.then && typeof promise.then === "function") {
          return promise.then(() => fn());
        }
        return fn();
      }
      /**
       *
       * @param {(Promise|undefined)} promise
       * @param {string} event
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCallHooks(promise, event) {
        let result = promise;
        const hooks = [];
        this._getCommandAndAncestors().reverse().filter((cmd) => cmd._lifeCycleHooks[event] !== void 0).forEach((hookedCommand) => {
          hookedCommand._lifeCycleHooks[event].forEach((callback) => {
            hooks.push({ hookedCommand, callback });
          });
        });
        if (event === "postAction") {
          hooks.reverse();
        }
        hooks.forEach((hookDetail) => {
          result = this._chainOrCall(result, () => {
            return hookDetail.callback(hookDetail.hookedCommand, this);
          });
        });
        return result;
      }
      /**
       *
       * @param {(Promise|undefined)} promise
       * @param {Command} subCommand
       * @param {string} event
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCallSubCommandHook(promise, subCommand, event) {
        let result = promise;
        if (this._lifeCycleHooks[event] !== void 0) {
          this._lifeCycleHooks[event].forEach((hook) => {
            result = this._chainOrCall(result, () => {
              return hook(this, subCommand);
            });
          });
        }
        return result;
      }
      /**
       * Process arguments in context of this command.
       * Returns action result, in case it is a promise.
       *
       * @private
       */
      _parseCommand(operands, unknown) {
        const parsed = this.parseOptions(unknown);
        this._parseOptionsEnv();
        this._parseOptionsImplied();
        operands = operands.concat(parsed.operands);
        unknown = parsed.unknown;
        this.args = operands.concat(unknown);
        if (operands && this._findCommand(operands[0])) {
          return this._dispatchSubcommand(operands[0], operands.slice(1), unknown);
        }
        if (this._getHelpCommand() && operands[0] === this._getHelpCommand().name()) {
          return this._dispatchHelpCommand(operands[1]);
        }
        if (this._defaultCommandName) {
          this._outputHelpIfRequested(unknown);
          return this._dispatchSubcommand(
            this._defaultCommandName,
            operands,
            unknown
          );
        }
        if (this.commands.length && this.args.length === 0 && !this._actionHandler && !this._defaultCommandName) {
          this.help({ error: true });
        }
        this._outputHelpIfRequested(parsed.unknown);
        this._checkForMissingMandatoryOptions();
        this._checkForConflictingOptions();
        const checkForUnknownOptions = () => {
          if (parsed.unknown.length > 0) {
            this.unknownOption(parsed.unknown[0]);
          }
        };
        const commandEvent = `command:${this.name()}`;
        if (this._actionHandler) {
          checkForUnknownOptions();
          this._processArguments();
          let promiseChain;
          promiseChain = this._chainOrCallHooks(promiseChain, "preAction");
          promiseChain = this._chainOrCall(
            promiseChain,
            () => this._actionHandler(this.processedArgs)
          );
          if (this.parent) {
            promiseChain = this._chainOrCall(promiseChain, () => {
              this.parent.emit(commandEvent, operands, unknown);
            });
          }
          promiseChain = this._chainOrCallHooks(promiseChain, "postAction");
          return promiseChain;
        }
        if (this.parent?.listenerCount(commandEvent)) {
          checkForUnknownOptions();
          this._processArguments();
          this.parent.emit(commandEvent, operands, unknown);
        } else if (operands.length) {
          if (this._findCommand("*")) {
            return this._dispatchSubcommand("*", operands, unknown);
          }
          if (this.listenerCount("command:*")) {
            this.emit("command:*", operands, unknown);
          } else if (this.commands.length) {
            this.unknownCommand();
          } else {
            checkForUnknownOptions();
            this._processArguments();
          }
        } else if (this.commands.length) {
          checkForUnknownOptions();
          this.help({ error: true });
        } else {
          checkForUnknownOptions();
          this._processArguments();
        }
      }
      /**
       * Find matching command.
       *
       * @private
       * @return {Command | undefined}
       */
      _findCommand(name) {
        if (!name) return void 0;
        return this.commands.find(
          (cmd) => cmd._name === name || cmd._aliases.includes(name)
        );
      }
      /**
       * Return an option matching `arg` if any.
       *
       * @param {string} arg
       * @return {Option}
       * @package
       */
      _findOption(arg) {
        return this.options.find((option) => option.is(arg));
      }
      /**
       * Display an error message if a mandatory option does not have a value.
       * Called after checking for help flags in leaf subcommand.
       *
       * @private
       */
      _checkForMissingMandatoryOptions() {
        this._getCommandAndAncestors().forEach((cmd) => {
          cmd.options.forEach((anOption) => {
            if (anOption.mandatory && cmd.getOptionValue(anOption.attributeName()) === void 0) {
              cmd.missingMandatoryOptionValue(anOption);
            }
          });
        });
      }
      /**
       * Display an error message if conflicting options are used together in this.
       *
       * @private
       */
      _checkForConflictingLocalOptions() {
        const definedNonDefaultOptions = this.options.filter((option) => {
          const optionKey = option.attributeName();
          if (this.getOptionValue(optionKey) === void 0) {
            return false;
          }
          return this.getOptionValueSource(optionKey) !== "default";
        });
        const optionsWithConflicting = definedNonDefaultOptions.filter(
          (option) => option.conflictsWith.length > 0
        );
        optionsWithConflicting.forEach((option) => {
          const conflictingAndDefined = definedNonDefaultOptions.find(
            (defined) => option.conflictsWith.includes(defined.attributeName())
          );
          if (conflictingAndDefined) {
            this._conflictingOption(option, conflictingAndDefined);
          }
        });
      }
      /**
       * Display an error message if conflicting options are used together.
       * Called after checking for help flags in leaf subcommand.
       *
       * @private
       */
      _checkForConflictingOptions() {
        this._getCommandAndAncestors().forEach((cmd) => {
          cmd._checkForConflictingLocalOptions();
        });
      }
      /**
       * Parse options from `argv` removing known options,
       * and return argv split into operands and unknown arguments.
       *
       * Side effects: modifies command by storing options. Does not reset state if called again.
       *
       * Examples:
       *
       *     argv => operands, unknown
       *     --known kkk op => [op], []
       *     op --known kkk => [op], []
       *     sub --unknown uuu op => [sub], [--unknown uuu op]
       *     sub -- --unknown uuu op => [sub --unknown uuu op], []
       *
       * @param {string[]} args
       * @return {{operands: string[], unknown: string[]}}
       */
      parseOptions(args) {
        const operands = [];
        const unknown = [];
        let dest = operands;
        function maybeOption(arg) {
          return arg.length > 1 && arg[0] === "-";
        }
        const negativeNumberArg = (arg) => {
          if (!/^-(\d+|\d*\.\d+)(e[+-]?\d+)?$/.test(arg)) return false;
          return !this._getCommandAndAncestors().some(
            (cmd) => cmd.options.map((opt2) => opt2.short).some((short) => /^-\d$/.test(short))
          );
        };
        let activeVariadicOption = null;
        let activeGroup = null;
        let i = 0;
        while (i < args.length || activeGroup) {
          const arg = activeGroup ?? args[i++];
          activeGroup = null;
          if (arg === "--") {
            if (dest === unknown) dest.push(arg);
            dest.push(...args.slice(i));
            break;
          }
          if (activeVariadicOption && (!maybeOption(arg) || negativeNumberArg(arg))) {
            this.emit(`option:${activeVariadicOption.name()}`, arg);
            continue;
          }
          activeVariadicOption = null;
          if (maybeOption(arg)) {
            const option = this._findOption(arg);
            if (option) {
              if (option.required) {
                const value = args[i++];
                if (value === void 0) this.optionMissingArgument(option);
                this.emit(`option:${option.name()}`, value);
              } else if (option.optional) {
                let value = null;
                if (i < args.length && (!maybeOption(args[i]) || negativeNumberArg(args[i]))) {
                  value = args[i++];
                }
                this.emit(`option:${option.name()}`, value);
              } else {
                this.emit(`option:${option.name()}`);
              }
              activeVariadicOption = option.variadic ? option : null;
              continue;
            }
          }
          if (arg.length > 2 && arg[0] === "-" && arg[1] !== "-") {
            const option = this._findOption(`-${arg[1]}`);
            if (option) {
              if (option.required || option.optional && this._combineFlagAndOptionalValue) {
                this.emit(`option:${option.name()}`, arg.slice(2));
              } else {
                this.emit(`option:${option.name()}`);
                activeGroup = `-${arg.slice(2)}`;
              }
              continue;
            }
          }
          if (/^--[^=]+=/.test(arg)) {
            const index = arg.indexOf("=");
            const option = this._findOption(arg.slice(0, index));
            if (option && (option.required || option.optional)) {
              this.emit(`option:${option.name()}`, arg.slice(index + 1));
              continue;
            }
          }
          if (dest === operands && maybeOption(arg) && !(this.commands.length === 0 && negativeNumberArg(arg))) {
            dest = unknown;
          }
          if ((this._enablePositionalOptions || this._passThroughOptions) && operands.length === 0 && unknown.length === 0) {
            if (this._findCommand(arg)) {
              operands.push(arg);
              unknown.push(...args.slice(i));
              break;
            } else if (this._getHelpCommand() && arg === this._getHelpCommand().name()) {
              operands.push(arg, ...args.slice(i));
              break;
            } else if (this._defaultCommandName) {
              unknown.push(arg, ...args.slice(i));
              break;
            }
          }
          if (this._passThroughOptions) {
            dest.push(arg, ...args.slice(i));
            break;
          }
          dest.push(arg);
        }
        return { operands, unknown };
      }
      /**
       * Return an object containing local option values as key-value pairs.
       *
       * @return {object}
       */
      opts() {
        if (this._storeOptionsAsProperties) {
          const result = {};
          const len = this.options.length;
          for (let i = 0; i < len; i++) {
            const key = this.options[i].attributeName();
            result[key] = key === this._versionOptionName ? this._version : this[key];
          }
          return result;
        }
        return this._optionValues;
      }
      /**
       * Return an object containing merged local and global option values as key-value pairs.
       *
       * @return {object}
       */
      optsWithGlobals() {
        return this._getCommandAndAncestors().reduce(
          (combinedOptions, cmd) => Object.assign(combinedOptions, cmd.opts()),
          {}
        );
      }
      /**
       * Display error message and exit (or call exitOverride).
       *
       * @param {string} message
       * @param {object} [errorOptions]
       * @param {string} [errorOptions.code] - an id string representing the error
       * @param {number} [errorOptions.exitCode] - used with process.exit
       */
      error(message, errorOptions) {
        this._outputConfiguration.outputError(
          `${message}
`,
          this._outputConfiguration.writeErr
        );
        if (typeof this._showHelpAfterError === "string") {
          this._outputConfiguration.writeErr(`${this._showHelpAfterError}
`);
        } else if (this._showHelpAfterError) {
          this._outputConfiguration.writeErr("\n");
          this.outputHelp({ error: true });
        }
        const config = errorOptions || {};
        const exitCode = config.exitCode || 1;
        const code = config.code || "commander.error";
        this._exit(exitCode, code, message);
      }
      /**
       * Apply any option related environment variables, if option does
       * not have a value from cli or client code.
       *
       * @private
       */
      _parseOptionsEnv() {
        this.options.forEach((option) => {
          if (option.envVar && option.envVar in process2.env) {
            const optionKey = option.attributeName();
            if (this.getOptionValue(optionKey) === void 0 || ["default", "config", "env"].includes(
              this.getOptionValueSource(optionKey)
            )) {
              if (option.required || option.optional) {
                this.emit(`optionEnv:${option.name()}`, process2.env[option.envVar]);
              } else {
                this.emit(`optionEnv:${option.name()}`);
              }
            }
          }
        });
      }
      /**
       * Apply any implied option values, if option is undefined or default value.
       *
       * @private
       */
      _parseOptionsImplied() {
        const dualHelper = new DualOptions(this.options);
        const hasCustomOptionValue = (optionKey) => {
          return this.getOptionValue(optionKey) !== void 0 && !["default", "implied"].includes(this.getOptionValueSource(optionKey));
        };
        this.options.filter(
          (option) => option.implied !== void 0 && hasCustomOptionValue(option.attributeName()) && dualHelper.valueFromOption(
            this.getOptionValue(option.attributeName()),
            option
          )
        ).forEach((option) => {
          Object.keys(option.implied).filter((impliedKey) => !hasCustomOptionValue(impliedKey)).forEach((impliedKey) => {
            this.setOptionValueWithSource(
              impliedKey,
              option.implied[impliedKey],
              "implied"
            );
          });
        });
      }
      /**
       * Argument `name` is missing.
       *
       * @param {string} name
       * @private
       */
      missingArgument(name) {
        const message = `error: missing required argument '${name}'`;
        this.error(message, { code: "commander.missingArgument" });
      }
      /**
       * `Option` is missing an argument.
       *
       * @param {Option} option
       * @private
       */
      optionMissingArgument(option) {
        const message = `error: option '${option.flags}' argument missing`;
        this.error(message, { code: "commander.optionMissingArgument" });
      }
      /**
       * `Option` does not have a value, and is a mandatory option.
       *
       * @param {Option} option
       * @private
       */
      missingMandatoryOptionValue(option) {
        const message = `error: required option '${option.flags}' not specified`;
        this.error(message, { code: "commander.missingMandatoryOptionValue" });
      }
      /**
       * `Option` conflicts with another option.
       *
       * @param {Option} option
       * @param {Option} conflictingOption
       * @private
       */
      _conflictingOption(option, conflictingOption) {
        const findBestOptionFromValue = (option2) => {
          const optionKey = option2.attributeName();
          const optionValue = this.getOptionValue(optionKey);
          const negativeOption = this.options.find(
            (target) => target.negate && optionKey === target.attributeName()
          );
          const positiveOption = this.options.find(
            (target) => !target.negate && optionKey === target.attributeName()
          );
          if (negativeOption && (negativeOption.presetArg === void 0 && optionValue === false || negativeOption.presetArg !== void 0 && optionValue === negativeOption.presetArg)) {
            return negativeOption;
          }
          return positiveOption || option2;
        };
        const getErrorMessage = (option2) => {
          const bestOption = findBestOptionFromValue(option2);
          const optionKey = bestOption.attributeName();
          const source = this.getOptionValueSource(optionKey);
          if (source === "env") {
            return `environment variable '${bestOption.envVar}'`;
          }
          return `option '${bestOption.flags}'`;
        };
        const message = `error: ${getErrorMessage(option)} cannot be used with ${getErrorMessage(conflictingOption)}`;
        this.error(message, { code: "commander.conflictingOption" });
      }
      /**
       * Unknown option `flag`.
       *
       * @param {string} flag
       * @private
       */
      unknownOption(flag) {
        if (this._allowUnknownOption) return;
        let suggestion = "";
        if (flag.startsWith("--") && this._showSuggestionAfterError) {
          let candidateFlags = [];
          let command = this;
          do {
            const moreFlags = command.createHelp().visibleOptions(command).filter((option) => option.long).map((option) => option.long);
            candidateFlags = candidateFlags.concat(moreFlags);
            command = command.parent;
          } while (command && !command._enablePositionalOptions);
          suggestion = suggestSimilar(flag, candidateFlags);
        }
        const message = `error: unknown option '${flag}'${suggestion}`;
        this.error(message, { code: "commander.unknownOption" });
      }
      /**
       * Excess arguments, more than expected.
       *
       * @param {string[]} receivedArgs
       * @private
       */
      _excessArguments(receivedArgs) {
        if (this._allowExcessArguments) return;
        const expected = this.registeredArguments.length;
        const s = expected === 1 ? "" : "s";
        const forSubcommand = this.parent ? ` for '${this.name()}'` : "";
        const message = `error: too many arguments${forSubcommand}. Expected ${expected} argument${s} but got ${receivedArgs.length}.`;
        this.error(message, { code: "commander.excessArguments" });
      }
      /**
       * Unknown command.
       *
       * @private
       */
      unknownCommand() {
        const unknownName = this.args[0];
        let suggestion = "";
        if (this._showSuggestionAfterError) {
          const candidateNames = [];
          this.createHelp().visibleCommands(this).forEach((command) => {
            candidateNames.push(command.name());
            if (command.alias()) candidateNames.push(command.alias());
          });
          suggestion = suggestSimilar(unknownName, candidateNames);
        }
        const message = `error: unknown command '${unknownName}'${suggestion}`;
        this.error(message, { code: "commander.unknownCommand" });
      }
      /**
       * Get or set the program version.
       *
       * This method auto-registers the "-V, --version" option which will print the version number.
       *
       * You can optionally supply the flags and description to override the defaults.
       *
       * @param {string} [str]
       * @param {string} [flags]
       * @param {string} [description]
       * @return {(this | string | undefined)} `this` command for chaining, or version string if no arguments
       */
      version(str2, flags, description) {
        if (str2 === void 0) return this._version;
        this._version = str2;
        flags = flags || "-V, --version";
        description = description || "output the version number";
        const versionOption = this.createOption(flags, description);
        this._versionOptionName = versionOption.attributeName();
        this._registerOption(versionOption);
        this.on("option:" + versionOption.name(), () => {
          this._outputConfiguration.writeOut(`${str2}
`);
          this._exit(0, "commander.version", str2);
        });
        return this;
      }
      /**
       * Set the description.
       *
       * @param {string} [str]
       * @param {object} [argsDescription]
       * @return {(string|Command)}
       */
      description(str2, argsDescription) {
        if (str2 === void 0 && argsDescription === void 0)
          return this._description;
        this._description = str2;
        if (argsDescription) {
          this._argsDescription = argsDescription;
        }
        return this;
      }
      /**
       * Set the summary. Used when listed as subcommand of parent.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      summary(str2) {
        if (str2 === void 0) return this._summary;
        this._summary = str2;
        return this;
      }
      /**
       * Set an alias for the command.
       *
       * You may call more than once to add multiple aliases. Only the first alias is shown in the auto-generated help.
       *
       * @param {string} [alias]
       * @return {(string|Command)}
       */
      alias(alias) {
        if (alias === void 0) return this._aliases[0];
        let command = this;
        if (this.commands.length !== 0 && this.commands[this.commands.length - 1]._executableHandler) {
          command = this.commands[this.commands.length - 1];
        }
        if (alias === command._name)
          throw new Error("Command alias can't be the same as its name");
        const matchingCommand = this.parent?._findCommand(alias);
        if (matchingCommand) {
          const existingCmd = [matchingCommand.name()].concat(matchingCommand.aliases()).join("|");
          throw new Error(
            `cannot add alias '${alias}' to command '${this.name()}' as already have command '${existingCmd}'`
          );
        }
        command._aliases.push(alias);
        return this;
      }
      /**
       * Set aliases for the command.
       *
       * Only the first alias is shown in the auto-generated help.
       *
       * @param {string[]} [aliases]
       * @return {(string[]|Command)}
       */
      aliases(aliases) {
        if (aliases === void 0) return this._aliases;
        aliases.forEach((alias) => this.alias(alias));
        return this;
      }
      /**
       * Set / get the command usage `str`.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      usage(str2) {
        if (str2 === void 0) {
          if (this._usage) return this._usage;
          const args = this.registeredArguments.map((arg) => {
            return humanReadableArgName(arg);
          });
          return [].concat(
            this.options.length || this._helpOption !== null ? "[options]" : [],
            this.commands.length ? "[command]" : [],
            this.registeredArguments.length ? args : []
          ).join(" ");
        }
        this._usage = str2;
        return this;
      }
      /**
       * Get or set the name of the command.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      name(str2) {
        if (str2 === void 0) return this._name;
        this._name = str2;
        return this;
      }
      /**
       * Set/get the help group heading for this subcommand in parent command's help.
       *
       * @param {string} [heading]
       * @return {Command | string}
       */
      helpGroup(heading) {
        if (heading === void 0) return this._helpGroupHeading ?? "";
        this._helpGroupHeading = heading;
        return this;
      }
      /**
       * Set/get the default help group heading for subcommands added to this command.
       * (This does not override a group set directly on the subcommand using .helpGroup().)
       *
       * @example
       * program.commandsGroup('Development Commands:);
       * program.command('watch')...
       * program.command('lint')...
       * ...
       *
       * @param {string} [heading]
       * @returns {Command | string}
       */
      commandsGroup(heading) {
        if (heading === void 0) return this._defaultCommandGroup ?? "";
        this._defaultCommandGroup = heading;
        return this;
      }
      /**
       * Set/get the default help group heading for options added to this command.
       * (This does not override a group set directly on the option using .helpGroup().)
       *
       * @example
       * program
       *   .optionsGroup('Development Options:')
       *   .option('-d, --debug', 'output extra debugging')
       *   .option('-p, --profile', 'output profiling information')
       *
       * @param {string} [heading]
       * @returns {Command | string}
       */
      optionsGroup(heading) {
        if (heading === void 0) return this._defaultOptionGroup ?? "";
        this._defaultOptionGroup = heading;
        return this;
      }
      /**
       * @param {Option} option
       * @private
       */
      _initOptionGroup(option) {
        if (this._defaultOptionGroup && !option.helpGroupHeading)
          option.helpGroup(this._defaultOptionGroup);
      }
      /**
       * @param {Command} cmd
       * @private
       */
      _initCommandGroup(cmd) {
        if (this._defaultCommandGroup && !cmd.helpGroup())
          cmd.helpGroup(this._defaultCommandGroup);
      }
      /**
       * Set the name of the command from script filename, such as process.argv[1],
       * or require.main.filename, or __filename.
       *
       * (Used internally and public although not documented in README.)
       *
       * @example
       * program.nameFromFilename(require.main.filename);
       *
       * @param {string} filename
       * @return {Command}
       */
      nameFromFilename(filename) {
        this._name = path.basename(filename, path.extname(filename));
        return this;
      }
      /**
       * Get or set the directory for searching for executable subcommands of this command.
       *
       * @example
       * program.executableDir(__dirname);
       * // or
       * program.executableDir('subcommands');
       *
       * @param {string} [path]
       * @return {(string|null|Command)}
       */
      executableDir(path2) {
        if (path2 === void 0) return this._executableDir;
        this._executableDir = path2;
        return this;
      }
      /**
       * Return program help documentation.
       *
       * @param {{ error: boolean }} [contextOptions] - pass {error:true} to wrap for stderr instead of stdout
       * @return {string}
       */
      helpInformation(contextOptions) {
        const helper = this.createHelp();
        const context = this._getOutputContext(contextOptions);
        helper.prepareContext({
          error: context.error,
          helpWidth: context.helpWidth,
          outputHasColors: context.hasColors
        });
        const text = helper.formatHelp(this, helper);
        if (context.hasColors) return text;
        return this._outputConfiguration.stripColor(text);
      }
      /**
       * @typedef HelpContext
       * @type {object}
       * @property {boolean} error
       * @property {number} helpWidth
       * @property {boolean} hasColors
       * @property {function} write - includes stripColor if needed
       *
       * @returns {HelpContext}
       * @private
       */
      _getOutputContext(contextOptions) {
        contextOptions = contextOptions || {};
        const error = !!contextOptions.error;
        let baseWrite;
        let hasColors;
        let helpWidth;
        if (error) {
          baseWrite = (str2) => this._outputConfiguration.writeErr(str2);
          hasColors = this._outputConfiguration.getErrHasColors();
          helpWidth = this._outputConfiguration.getErrHelpWidth();
        } else {
          baseWrite = (str2) => this._outputConfiguration.writeOut(str2);
          hasColors = this._outputConfiguration.getOutHasColors();
          helpWidth = this._outputConfiguration.getOutHelpWidth();
        }
        const write = (str2) => {
          if (!hasColors) str2 = this._outputConfiguration.stripColor(str2);
          return baseWrite(str2);
        };
        return { error, write, hasColors, helpWidth };
      }
      /**
       * Output help information for this command.
       *
       * Outputs built-in help, and custom text added using `.addHelpText()`.
       *
       * @param {{ error: boolean } | Function} [contextOptions] - pass {error:true} to write to stderr instead of stdout
       */
      outputHelp(contextOptions) {
        let deprecatedCallback;
        if (typeof contextOptions === "function") {
          deprecatedCallback = contextOptions;
          contextOptions = void 0;
        }
        const outputContext = this._getOutputContext(contextOptions);
        const eventContext = {
          error: outputContext.error,
          write: outputContext.write,
          command: this
        };
        this._getCommandAndAncestors().reverse().forEach((command) => command.emit("beforeAllHelp", eventContext));
        this.emit("beforeHelp", eventContext);
        let helpInformation = this.helpInformation({ error: outputContext.error });
        if (deprecatedCallback) {
          helpInformation = deprecatedCallback(helpInformation);
          if (typeof helpInformation !== "string" && !Buffer.isBuffer(helpInformation)) {
            throw new Error("outputHelp callback must return a string or a Buffer");
          }
        }
        outputContext.write(helpInformation);
        if (this._getHelpOption()?.long) {
          this.emit(this._getHelpOption().long);
        }
        this.emit("afterHelp", eventContext);
        this._getCommandAndAncestors().forEach(
          (command) => command.emit("afterAllHelp", eventContext)
        );
      }
      /**
       * You can pass in flags and a description to customise the built-in help option.
       * Pass in false to disable the built-in help option.
       *
       * @example
       * program.helpOption('-?, --help' 'show help'); // customise
       * program.helpOption(false); // disable
       *
       * @param {(string | boolean)} flags
       * @param {string} [description]
       * @return {Command} `this` command for chaining
       */
      helpOption(flags, description) {
        if (typeof flags === "boolean") {
          if (flags) {
            if (this._helpOption === null) this._helpOption = void 0;
            if (this._defaultOptionGroup) {
              this._initOptionGroup(this._getHelpOption());
            }
          } else {
            this._helpOption = null;
          }
          return this;
        }
        this._helpOption = this.createOption(
          flags ?? "-h, --help",
          description ?? "display help for command"
        );
        if (flags || description) this._initOptionGroup(this._helpOption);
        return this;
      }
      /**
       * Lazy create help option.
       * Returns null if has been disabled with .helpOption(false).
       *
       * @returns {(Option | null)} the help option
       * @package
       */
      _getHelpOption() {
        if (this._helpOption === void 0) {
          this.helpOption(void 0, void 0);
        }
        return this._helpOption;
      }
      /**
       * Supply your own option to use for the built-in help option.
       * This is an alternative to using helpOption() to customise the flags and description etc.
       *
       * @param {Option} option
       * @return {Command} `this` command for chaining
       */
      addHelpOption(option) {
        this._helpOption = option;
        this._initOptionGroup(option);
        return this;
      }
      /**
       * Output help information and exit.
       *
       * Outputs built-in help, and custom text added using `.addHelpText()`.
       *
       * @param {{ error: boolean }} [contextOptions] - pass {error:true} to write to stderr instead of stdout
       */
      help(contextOptions) {
        this.outputHelp(contextOptions);
        let exitCode = Number(process2.exitCode ?? 0);
        if (exitCode === 0 && contextOptions && typeof contextOptions !== "function" && contextOptions.error) {
          exitCode = 1;
        }
        this._exit(exitCode, "commander.help", "(outputHelp)");
      }
      /**
       * // Do a little typing to coordinate emit and listener for the help text events.
       * @typedef HelpTextEventContext
       * @type {object}
       * @property {boolean} error
       * @property {Command} command
       * @property {function} write
       */
      /**
       * Add additional text to be displayed with the built-in help.
       *
       * Position is 'before' or 'after' to affect just this command,
       * and 'beforeAll' or 'afterAll' to affect this command and all its subcommands.
       *
       * @param {string} position - before or after built-in help
       * @param {(string | Function)} text - string to add, or a function returning a string
       * @return {Command} `this` command for chaining
       */
      addHelpText(position, text) {
        const allowedValues = ["beforeAll", "before", "after", "afterAll"];
        if (!allowedValues.includes(position)) {
          throw new Error(`Unexpected value for position to addHelpText.
Expecting one of '${allowedValues.join("', '")}'`);
        }
        const helpEvent = `${position}Help`;
        this.on(helpEvent, (context) => {
          let helpStr;
          if (typeof text === "function") {
            helpStr = text({ error: context.error, command: context.command });
          } else {
            helpStr = text;
          }
          if (helpStr) {
            context.write(`${helpStr}
`);
          }
        });
        return this;
      }
      /**
       * Output help information if help flags specified
       *
       * @param {Array} args - array of options to search for help flags
       * @private
       */
      _outputHelpIfRequested(args) {
        const helpOption = this._getHelpOption();
        const helpRequested = helpOption && args.find((arg) => helpOption.is(arg));
        if (helpRequested) {
          this.outputHelp();
          this._exit(0, "commander.helpDisplayed", "(outputHelp)");
        }
      }
    };
    function incrementNodeInspectorPort(args) {
      return args.map((arg) => {
        if (!arg.startsWith("--inspect")) {
          return arg;
        }
        let debugOption;
        let debugHost = "127.0.0.1";
        let debugPort = "9229";
        let match;
        if ((match = arg.match(/^(--inspect(-brk)?)$/)) !== null) {
          debugOption = match[1];
        } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+)$/)) !== null) {
          debugOption = match[1];
          if (/^\d+$/.test(match[3])) {
            debugPort = match[3];
          } else {
            debugHost = match[3];
          }
        } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+):(\d+)$/)) !== null) {
          debugOption = match[1];
          debugHost = match[3];
          debugPort = match[4];
        }
        if (debugOption && debugPort !== "0") {
          return `${debugOption}=${debugHost}:${parseInt(debugPort) + 1}`;
        }
        return arg;
      });
    }
    function useColor() {
      if (process2.env.NO_COLOR || process2.env.FORCE_COLOR === "0" || process2.env.FORCE_COLOR === "false")
        return false;
      if (process2.env.FORCE_COLOR || process2.env.CLICOLOR_FORCE !== void 0)
        return true;
      return void 0;
    }
    exports.Command = Command3;
    exports.useColor = useColor;
  }
});

// node_modules/commander/index.js
var require_commander = __commonJS({
  "node_modules/commander/index.js"(exports) {
    var { Argument: Argument2 } = require_argument();
    var { Command: Command3 } = require_command();
    var { CommanderError: CommanderError2, InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var { Help: Help2 } = require_help();
    var { Option: Option2 } = require_option();
    exports.program = new Command3();
    exports.createCommand = (name) => new Command3(name);
    exports.createOption = (flags, description) => new Option2(flags, description);
    exports.createArgument = (name, description) => new Argument2(name, description);
    exports.Command = Command3;
    exports.Option = Option2;
    exports.Argument = Argument2;
    exports.Help = Help2;
    exports.CommanderError = CommanderError2;
    exports.InvalidArgumentError = InvalidArgumentError2;
    exports.InvalidOptionArgumentError = InvalidArgumentError2;
  }
});

// src/errors.ts
var EXIT, EXIT_FOR, EcampError;
var init_errors = __esm({
  "src/errors.ts"() {
    "use strict";
    EXIT = {
      OK: 0,
      ERROR: 1,
      // unexpected / generic
      USAGE: 2,
      // bad arguments or options
      AUTH: 3,
      // not logged in, token expired and could not be refreshed, login failed
      NOT_FOUND: 4,
      // resource or name could not be resolved
      VALIDATION: 5,
      // the API rejected the payload (HTTP 422 / 400)
      FORBIDDEN: 6,
      // logged in, but not allowed (HTTP 403)
      CONFLICT: 7,
      // ambiguous name, or state conflict (HTTP 409)
      NETWORK: 8,
      // instance unreachable, timeout, 5xx
      CONFIRM: 10
      // destructive action needs --yes (non-interactive) or the user said no
    };
    EXIT_FOR = {
      error: EXIT.ERROR,
      usage: EXIT.USAGE,
      auth_required: EXIT.AUTH,
      auth_failed: EXIT.AUTH,
      not_found: EXIT.NOT_FOUND,
      validation: EXIT.VALIDATION,
      forbidden: EXIT.FORBIDDEN,
      ambiguous: EXIT.CONFLICT,
      conflict: EXIT.CONFLICT,
      network: EXIT.NETWORK,
      server: EXIT.NETWORK,
      confirmation_required: EXIT.CONFIRM,
      aborted: EXIT.CONFIRM
    };
    EcampError = class extends Error {
      code;
      status;
      hint;
      violations;
      candidates;
      constructor(code, message, extra = {}) {
        super(message);
        this.code = code;
        this.status = extra.status;
        this.hint = extra.hint;
        this.violations = extra.violations;
        this.candidates = extra.candidates;
      }
      get exitCode() {
        return EXIT_FOR[this.code] ?? EXIT.ERROR;
      }
      toJSON() {
        return {
          error: {
            code: this.code,
            message: this.message,
            ...this.status !== void 0 && { status: this.status },
            ...this.hint && { hint: this.hint },
            ...this.violations?.length && { violations: this.violations },
            ...this.candidates?.length && { candidates: this.candidates }
          }
        };
      }
    };
  }
});

// src/http.ts
var USER_AGENT, httpFetch;
var init_http = __esm({
  "src/http.ts"() {
    "use strict";
    USER_AGENT = `ecamp-cli/${true ? "0.2.0" : "dev"} (+https://github.com/PfadiMH/ecamp-cli)`;
    httpFetch = (input, init = {}) => {
      const headers = new Headers(init.headers);
      if (!headers.has("User-Agent")) headers.set("User-Agent", USER_AGENT);
      return fetch(input, { ...init, headers });
    };
  }
});

// src/config.ts
import { mkdirSync, readFileSync, writeFileSync, existsSync, chmodSync, renameSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
function configDir() {
  if (process.env.ECAMP_CONFIG_DIR) return process.env.ECAMP_CONFIG_DIR;
  const base = process.env.XDG_CONFIG_HOME || join(homedir(), ".config");
  return join(base, "ecamp");
}
function ensureDir() {
  const dir = configDir();
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true, mode: 448 });
  return dir;
}
function readJson(file, fallback) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}
function writeJsonAtomic(file, data, mode) {
  ensureDir();
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n", { mode });
  chmodSync(tmp, mode);
  renameSync(tmp, file);
}
function loadConfig() {
  const c3 = readJson(configFile(), { profiles: {} });
  c3.profiles ??= {};
  return c3;
}
function saveConfig(c3) {
  writeJsonAtomic(configFile(), c3, 420);
}
function loadCredentials() {
  return readJson(credentialsFile(), {});
}
function saveCredentials(name, cred) {
  const all = loadCredentials();
  if (cred) all[name] = cred;
  else delete all[name];
  writeJsonAtomic(credentialsFile(), all, 384);
}
function normalizeUrl(input) {
  let u = input.trim();
  if (!/^https?:\/\//i.test(u)) u = `https://${u}`;
  u = u.replace(/\/+$/, "");
  u = u.replace(/\/api$/, "");
  return u;
}
function profileNameFor(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
function upsertProfile(name, info2, makeCurrent = true) {
  const c3 = loadConfig();
  c3.profiles[name] = info2;
  if (makeCurrent || !c3.current) c3.current = name;
  saveConfig(c3);
}
function removeProfile(name) {
  const c3 = loadConfig();
  delete c3.profiles[name];
  if (c3.current === name) c3.current = Object.keys(c3.profiles)[0];
  saveConfig(c3);
  saveCredentials(name, void 0);
}
function setDefaultCamp(name, campId) {
  const c3 = loadConfig();
  if (!c3.profiles[name]) return;
  if (campId) c3.profiles[name].defaultCamp = campId;
  else delete c3.profiles[name].defaultCamp;
  saveConfig(c3);
}
function setCurrentProfile(name) {
  const c3 = loadConfig();
  c3.current = name;
  saveConfig(c3);
}
var configFile, credentialsFile;
var init_config = __esm({
  "src/config.ts"() {
    "use strict";
    configFile = () => join(configDir(), "config.json");
    credentialsFile = () => join(configDir(), "credentials.json");
  }
});

// src/client.ts
function decodeJwt(token) {
  const part = token.split(".")[1];
  if (!part) throw new EcampError("auth_failed", "Token is not a JWT");
  try {
    return JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
  } catch {
    throw new EcampError("auth_failed", "Token is not a valid JWT");
  }
}
function parseSetCookies(headers) {
  const out2 = {};
  const list = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [];
  for (const c3 of list) {
    const first = c3.split(";")[0];
    const eq = first.indexOf("=");
    if (eq > 0) out2[first.slice(0, eq).trim()] = first.slice(eq + 1).trim();
  }
  return out2;
}
function credentialsFromCookies(cookies, prefix, method, previousRefresh) {
  const hp = cookies[`${prefix}jwt_hp`];
  const s = cookies[`${prefix}jwt_s`];
  if (!hp || !s) return void 0;
  const token = `${hp}.${s}`;
  const claims = decodeJwt(token);
  return {
    token,
    refreshToken: cookies[`${prefix}refresh_token`] ?? previousRefresh,
    expiresAt: typeof claims.exp === "number" ? claims.exp : void 0,
    user: typeof claims.user === "string" ? claims.user : void 0,
    username: typeof claims.username === "string" ? claims.username : void 0,
    method
  };
}
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
async function toError(res, method, url) {
  let body = {};
  try {
    body = await res.json();
  } catch {
  }
  const detail = body.detail || body.message || body["hydra:description"] || res.statusText;
  const violations = Array.isArray(body.violations) ? body.violations.map((v) => ({ propertyPath: v.propertyPath, message: v.message })) : void 0;
  const path = new URL(url).pathname;
  switch (res.status) {
    case 400:
    case 422:
      return new EcampError("validation", `${detail || "Invalid request"} (${method} ${path})`, {
        status: res.status,
        violations
      });
    case 401:
      return new EcampError("auth_required", `Not authenticated (${method} ${path})`, {
        status: 401,
        hint: "Run: ecamp login"
      });
    case 403:
      return new EcampError("forbidden", `${detail || "Access denied"} (${method} ${path})`, { status: 403 });
    case 404:
      return new EcampError("not_found", `Not found: ${path}`, { status: 404 });
    case 409:
      return new EcampError("conflict", `${detail} (${method} ${path})`, { status: 409 });
    default:
      return new EcampError(res.status >= 500 ? "server" : "error", `HTTP ${res.status}: ${detail} (${method} ${path})`, {
        status: res.status
      });
  }
}
function embeddedItems(res) {
  const e = res?._embedded?.items;
  if (Array.isArray(e)) return e;
  return [];
}
function link(res, rel) {
  const l = res?._links?.[rel];
  if (!l) return void 0;
  return Array.isArray(l) ? l[0]?.href : l.href;
}
function idFromIri(iri) {
  if (!iri) return void 0;
  return iri.split("/").filter(Boolean).pop();
}
var RETRY_STATUS, Client;
var init_client = __esm({
  "src/client.ts"() {
    "use strict";
    init_http();
    init_config();
    init_errors();
    RETRY_STATUS = /* @__PURE__ */ new Set([502, 503, 504]);
    Client = class {
      profileName;
      info;
      cred;
      dryRun = false;
      planned = [];
      dryCounter = 0;
      persistCredentials;
      log;
      fetchImpl;
      constructor(opts) {
        this.profileName = opts.profileName;
        this.info = opts.info;
        this.cred = opts.cred;
        this.persistCredentials = opts.persistCredentials ?? true;
        this.log = opts.log ?? (() => {
        });
        this.fetchImpl = opts.fetchImpl ?? httpFetch;
      }
      /** Absolute URL for an API path, IRI (/api/...) or absolute URL. */
      url(pathOrIri) {
        if (/^https?:\/\//.test(pathOrIri)) return pathOrIri;
        const root = new URL(this.info.apiRoot);
        const rootPath = root.pathname.replace(/\/+$/, "");
        if (pathOrIri.startsWith(rootPath + "/") || pathOrIri === rootPath) return root.origin + pathOrIri;
        return this.info.apiRoot.replace(/\/+$/, "") + "/" + pathOrIri.replace(/^\/+/, "");
      }
      /** Turn an absolute URL or path into the IRI form the API uses (/api/...). */
      iri(pathOrUrl) {
        if (/^https?:\/\//.test(pathOrUrl)) return new URL(pathOrUrl).pathname;
        const rootPath = new URL(this.info.apiRoot).pathname.replace(/\/+$/, "");
        if (pathOrUrl.startsWith(rootPath + "/")) return pathOrUrl;
        return rootPath + "/" + pathOrUrl.replace(/^\/+/, "");
      }
      authCookieHeader() {
        if (!this.cred) return void 0;
        const [h, p, s] = this.cred.token.split(".");
        const prefix = this.info.cookiePrefix;
        return `${prefix}jwt_hp=${h}.${p}; ${prefix}jwt_s=${s}`;
      }
      buildUrl(pathOrIri, query) {
        const u = new URL(this.url(pathOrIri));
        for (const [k, v] of Object.entries(query ?? {})) {
          if (v === void 0) continue;
          if (Array.isArray(v)) v.forEach((x) => u.searchParams.append(k, String(x)));
          else u.searchParams.set(k, String(v));
        }
        return u.toString();
      }
      async request(method, pathOrIri, opts = {}) {
        const m = method.toUpperCase();
        const isWrite = m !== "GET" && m !== "HEAD";
        if (isWrite && this.dryRun) {
          const path = this.iri(pathOrIri);
          this.planned.push({ method: m, path, ...opts.body !== void 0 && { body: opts.body } });
          this.log(`[dry-run] ${m} ${path}`);
          if (m === "POST") {
            const id = `dryrun-${++this.dryCounter}`;
            const collection = path.replace(/\/+$/, "");
            return { id, _links: { self: { href: `${collection}/${id}` } }, ...opts.body };
          }
          return { dryRun: true, ...opts.body };
        }
        const auth = opts.auth ?? true;
        if (auth && !this.cred) {
          throw new EcampError("auth_required", `Not logged in to ${this.info.url}`, {
            hint: `Run: ecamp login --instance ${this.info.url}   (or set ECAMP_TOKEN)`
          });
        }
        if (auth && this.cred?.expiresAt && this.cred.expiresAt * 1e3 < Date.now() + 3e4) {
          await this.refresh();
        }
        let attempt = 0;
        let refreshed = false;
        for (; ; ) {
          attempt++;
          const headers = {
            Accept: opts.accept ?? "application/hal+json",
            ...opts.headers
          };
          if (opts.body !== void 0) {
            headers["Content-Type"] = m === "PATCH" ? "application/merge-patch+json" : "application/json";
          }
          if (auth && this.cred) {
            headers.Authorization = `Bearer ${this.cred.token}`;
            headers.Cookie = this.authCookieHeader();
          }
          const url = this.buildUrl(pathOrIri, opts.query);
          this.log(`${m} ${url}`);
          let res;
          try {
            res = await this.fetchImpl(url, {
              method: m,
              headers,
              body: opts.body !== void 0 ? JSON.stringify(opts.body) : void 0,
              redirect: "manual",
              signal: AbortSignal.timeout(opts.timeoutMs ?? 9e4)
            });
          } catch (e) {
            if (!isWrite && attempt < 3) {
              await sleep(1e3 * attempt);
              continue;
            }
            throw new EcampError("network", `Request failed: ${m} ${url}: ${e.message}`);
          }
          this.log(`<- ${res.status}`);
          if (res.status === 401 && auth && !refreshed && this.cred?.refreshToken) {
            refreshed = true;
            await this.refresh();
            continue;
          }
          if (RETRY_STATUS.has(res.status) && !isWrite && attempt < 3) {
            await sleep(1500 * attempt);
            continue;
          }
          if (opts.raw) {
            if (!res.ok && !(res.status >= 300 && res.status < 400)) throw await toError(res, m, url);
            return res;
          }
          if (!res.ok) throw await toError(res, m, url);
          if (res.status === 204) return void 0;
          const text = await res.text();
          if (!text) return void 0;
          try {
            return JSON.parse(text);
          } catch {
            throw new EcampError("server", `Unexpected non-JSON response from ${url}`, { status: res.status });
          }
        }
      }
      get(p, query) {
        return this.request("GET", p, { query });
      }
      post(p, body) {
        return this.request("POST", p, { body });
      }
      patch(p, body) {
        return this.request("PATCH", p, { body });
      }
      delete(p) {
        return this.request("DELETE", p);
      }
      /** GET a collection and return its items, following `next` links. */
      async list(p, query) {
        const out2 = [];
        let page = await this.get(p, query);
        let guard = 0;
        while (page) {
          out2.push(...embeddedItems(page));
          const next = page._links?.next;
          if (!next?.href || ++guard > 200) break;
          page = await this.get(next.href);
        }
        return out2;
      }
      /** Exchange the refresh token for a new JWT (refresh tokens are single use). */
      async refresh() {
        if (!this.cred?.refreshToken) {
          throw new EcampError("auth_required", "Session expired", {
            hint: `Run: ecamp login --instance ${this.info.url}`
          });
        }
        const prefix = this.info.cookiePrefix;
        const res = await this.fetchImpl(this.url("token/refresh"), {
          method: "POST",
          headers: { Cookie: `${prefix}refresh_token=${this.cred.refreshToken}`, Accept: "application/json" },
          redirect: "manual",
          signal: AbortSignal.timeout(6e4)
        }).catch((e) => {
          throw new EcampError("network", `Token refresh failed: ${e.message}`);
        });
        const next = credentialsFromCookies(parseSetCookies(res.headers), prefix, this.cred.method);
        if (!res.ok || !next) {
          throw new EcampError("auth_required", "Session expired and could not be refreshed", {
            status: res.status,
            hint: `Run: ecamp login --instance ${this.info.url}`
          });
        }
        this.cred = next;
        this.log("refreshed access token");
        if (this.persistCredentials) saveCredentials(this.profileName, next);
      }
    };
  }
});

// src/model.ts
var model_exports = {};
__export(model_exports, {
  collaboratorLabel: () => collaboratorLabel,
  embeddedItems: () => embeddedItems,
  toActivity: () => toActivity,
  toCamp: () => toCamp,
  toCategory: () => toCategory,
  toChecklist: () => toChecklist,
  toChecklistItem: () => toChecklistItem,
  toCollaborator: () => toCollaborator,
  toComment: () => toComment,
  toContentNode: () => toContentNode,
  toDay: () => toDay,
  toMaterialItem: () => toMaterialItem,
  toMaterialList: () => toMaterialList,
  toPeriod: () => toPeriod,
  toProgressLabel: () => toProgressLabel,
  toScheduleEntry: () => toScheduleEntry
});
function embedded(r, rel) {
  const e = r._embedded?.[rel];
  return Array.isArray(e) ? void 0 : e;
}
function embeddedList(r, rel) {
  const e = r._embedded?.[rel];
  return Array.isArray(e) ? e : [];
}
function toCamp(r) {
  return {
    id: r.id,
    title: r.title,
    shortTitle: str(r.shortTitle),
    motto: str(r.motto),
    isPrototype: !!r.isPrototype,
    isShared: !!r.isShared,
    kind: str(r.kind),
    organizer: str(r.organizer),
    addressName: str(r.addressName),
    addressStreet: str(r.addressStreet),
    addressZipcode: str(r.addressZipcode),
    addressCity: str(r.addressCity),
    coachName: str(r.coachName),
    courseNumber: str(r.courseNumber),
    courseKind: str(r.courseKind),
    trainingAdvisorName: str(r.trainingAdvisorName),
    printYSLogoOnPicasso: !!r.printYSLogoOnPicasso,
    creatorId: idFromIri(link(r, "creator")) ?? null
  };
}
function toPeriod(r) {
  return {
    id: r.id,
    campId: idFromIri(link(r, "camp")),
    description: str(r.description),
    start: r.start,
    end: r.end
  };
}
function toDay(r) {
  return {
    id: r.id,
    periodId: idFromIri(link(r, "period")),
    number: r.number,
    dayOffset: r.dayOffset,
    date: String(r.start).slice(0, 10),
    responsibles: embeddedList(r, "dayResponsibles").map((d) => idFromIri(link(d, "campCollaboration"))).filter((x) => !!x)
  };
}
function toCategory(r) {
  return {
    id: r.id,
    campId: idFromIri(link(r, "camp")),
    short: r.short,
    name: r.name,
    color: r.color,
    numberingStyle: r.numberingStyle,
    preferredContentTypes: embeddedList(r, "preferredContentTypes").map((c3) => c3.name)
  };
}
function toScheduleEntry(r) {
  return {
    id: r.id,
    activityId: idFromIri(link(r, "activity")),
    periodId: idFromIri(link(r, "period")) ?? null,
    dayId: idFromIri(link(r, "day")) ?? null,
    number: str(r.number),
    dayNumber: r.dayNumber ?? null,
    start: r.start,
    end: r.end,
    left: r.left ?? null,
    width: r.width ?? null
  };
}
function toActivity(r) {
  const pl = embedded(r, "progressLabel");
  return {
    id: r.id,
    campId: idFromIri(link(r, "camp")),
    title: r.title,
    location: r.location ?? "",
    categoryId: idFromIri(link(r, "category")) ?? null,
    progressLabelId: idFromIri(link(r, "progressLabel")) ?? null,
    progressLabel: pl?.title ?? null,
    rootContentNodeId: idFromIri(link(r, "rootContentNode")) ?? null,
    scheduleEntries: embeddedList(r, "scheduleEntries").map(toScheduleEntry),
    responsibles: embeddedList(r, "activityResponsibles").map((a) => idFromIri(link(a, "campCollaboration"))).filter((x) => !!x)
  };
}
function toCollaborator(r) {
  const u = embedded(r, "user");
  return {
    id: r.id,
    campId: idFromIri(link(r, "camp")),
    userId: idFromIri(link(r, "user")) ?? null,
    name: u?.displayName ?? null,
    inviteEmail: str(r.inviteEmail),
    role: r.role,
    status: r.status,
    abbreviation: str(r.abbreviation) ?? u?.abbreviation ?? null,
    color: str(r.color) ?? u?.color ?? null
  };
}
function collaboratorLabel(c3) {
  return c3.name ?? c3.inviteEmail ?? c3.id;
}
function toProgressLabel(r) {
  return {
    id: r.id,
    campId: idFromIri(link(r, "camp")),
    title: r.title,
    position: r.position
  };
}
function toContentNode(r) {
  const iri = link(r, "self");
  const parts = iri.split("/");
  return {
    id: r.id,
    type: r.contentTypeName,
    kind: parts[parts.length - 2],
    parentId: idFromIri(link(r, "parent")) ?? null,
    slot: str(r.slot),
    position: r.position ?? 0,
    instanceName: str(r.instanceName),
    data: r.data ?? null,
    iri
  };
}
function toMaterialList(r) {
  return {
    id: r.id,
    campId: idFromIri(link(r, "camp")),
    name: r.name,
    itemCount: r.itemCount ?? null,
    personalForCollaboratorId: idFromIri(link(r, "campCollaboration")) ?? null
  };
}
function toMaterialItem(r) {
  return {
    id: r.id,
    materialListId: idFromIri(link(r, "materialList")),
    article: r.article,
    quantity: r.quantity ?? null,
    unit: str(r.unit),
    periodId: idFromIri(link(r, "period")) ?? null,
    materialNodeId: idFromIri(link(r, "materialNode")) ?? null,
    ...r.done !== void 0 && { done: !!r.done }
  };
}
function toChecklist(r) {
  return {
    id: r.id,
    campId: idFromIri(link(r, "camp")) ?? null,
    name: r.name,
    isPrototype: !!r.isPrototype
  };
}
function toChecklistItem(r) {
  return {
    id: r.id,
    checklistId: idFromIri(link(r, "checklist")),
    parentId: idFromIri(link(r, "parent")) ?? null,
    text: r.text,
    position: r.position ?? 0
  };
}
function toComment(r) {
  const a = embedded(r, "author");
  return {
    id: r.id,
    campId: idFromIri(link(r, "camp")),
    activityId: idFromIri(link(r, "activity")) ?? null,
    parentId: idFromIri(link(r, "parent")) ?? null,
    author: a?.displayName ?? idFromIri(link(r, "author")) ?? null,
    textHtml: r.textHtml ?? "",
    createTime: str(r.createTime)
  };
}
var str;
var init_model = __esm({
  "src/model.ts"() {
    "use strict";
    init_client();
    str = (v) => v === void 0 ? null : v;
  }
});

// node_modules/yaml/dist/nodes/identity.js
var require_identity = __commonJS({
  "node_modules/yaml/dist/nodes/identity.js"(exports) {
    "use strict";
    var ALIAS = /* @__PURE__ */ Symbol.for("yaml.alias");
    var DOC = /* @__PURE__ */ Symbol.for("yaml.document");
    var MAP = /* @__PURE__ */ Symbol.for("yaml.map");
    var PAIR = /* @__PURE__ */ Symbol.for("yaml.pair");
    var SCALAR = /* @__PURE__ */ Symbol.for("yaml.scalar");
    var SEQ = /* @__PURE__ */ Symbol.for("yaml.seq");
    var NODE_TYPE = /* @__PURE__ */ Symbol.for("yaml.node.type");
    var isAlias = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === ALIAS;
    var isDocument = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === DOC;
    var isMap = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === MAP;
    var isPair = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === PAIR;
    var isScalar = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SCALAR;
    var isSeq = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SEQ;
    function isCollection(node) {
      if (node && typeof node === "object")
        switch (node[NODE_TYPE]) {
          case MAP:
          case SEQ:
            return true;
        }
      return false;
    }
    function isNode(node) {
      if (node && typeof node === "object")
        switch (node[NODE_TYPE]) {
          case ALIAS:
          case MAP:
          case SCALAR:
          case SEQ:
            return true;
        }
      return false;
    }
    var hasAnchor = (node) => (isScalar(node) || isCollection(node)) && !!node.anchor;
    exports.ALIAS = ALIAS;
    exports.DOC = DOC;
    exports.MAP = MAP;
    exports.NODE_TYPE = NODE_TYPE;
    exports.PAIR = PAIR;
    exports.SCALAR = SCALAR;
    exports.SEQ = SEQ;
    exports.hasAnchor = hasAnchor;
    exports.isAlias = isAlias;
    exports.isCollection = isCollection;
    exports.isDocument = isDocument;
    exports.isMap = isMap;
    exports.isNode = isNode;
    exports.isPair = isPair;
    exports.isScalar = isScalar;
    exports.isSeq = isSeq;
  }
});

// node_modules/yaml/dist/visit.js
var require_visit = __commonJS({
  "node_modules/yaml/dist/visit.js"(exports) {
    "use strict";
    var identity = require_identity();
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove node");
    function visit(node, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node)) {
        const cd = visit_(null, node.contents, visitor_, Object.freeze([node]));
        if (cd === REMOVE)
          node.contents = null;
      } else
        visit_(null, node, visitor_, Object.freeze([]));
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP;
    visit.REMOVE = REMOVE;
    function visit_(key, node, visitor, path) {
      const ctrl = callVisitor(key, node, visitor, path);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path, ctrl);
        return visit_(key, ctrl, visitor, path);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node)) {
          path = Object.freeze(path.concat(node));
          for (let i = 0; i < node.items.length; ++i) {
            const ci = visit_(i, node.items[i], visitor, path);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node.items.splice(i, 1);
              i -= 1;
            }
          }
        } else if (identity.isPair(node)) {
          path = Object.freeze(path.concat(node));
          const ck = visit_("key", node.key, visitor, path);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node.key = null;
          const cv = visit_("value", node.value, visitor, path);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node.value = null;
        }
      }
      return ctrl;
    }
    async function visitAsync(node, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node)) {
        const cd = await visitAsync_(null, node.contents, visitor_, Object.freeze([node]));
        if (cd === REMOVE)
          node.contents = null;
      } else
        await visitAsync_(null, node, visitor_, Object.freeze([]));
    }
    visitAsync.BREAK = BREAK;
    visitAsync.SKIP = SKIP;
    visitAsync.REMOVE = REMOVE;
    async function visitAsync_(key, node, visitor, path) {
      const ctrl = await callVisitor(key, node, visitor, path);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path, ctrl);
        return visitAsync_(key, ctrl, visitor, path);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node)) {
          path = Object.freeze(path.concat(node));
          for (let i = 0; i < node.items.length; ++i) {
            const ci = await visitAsync_(i, node.items[i], visitor, path);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node.items.splice(i, 1);
              i -= 1;
            }
          }
        } else if (identity.isPair(node)) {
          path = Object.freeze(path.concat(node));
          const ck = await visitAsync_("key", node.key, visitor, path);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node.key = null;
          const cv = await visitAsync_("value", node.value, visitor, path);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node.value = null;
        }
      }
      return ctrl;
    }
    function initVisitor(visitor) {
      if (typeof visitor === "object" && (visitor.Collection || visitor.Node || visitor.Value)) {
        return Object.assign({
          Alias: visitor.Node,
          Map: visitor.Node,
          Scalar: visitor.Node,
          Seq: visitor.Node
        }, visitor.Value && {
          Map: visitor.Value,
          Scalar: visitor.Value,
          Seq: visitor.Value
        }, visitor.Collection && {
          Map: visitor.Collection,
          Seq: visitor.Collection
        }, visitor);
      }
      return visitor;
    }
    function callVisitor(key, node, visitor, path) {
      if (typeof visitor === "function")
        return visitor(key, node, path);
      if (identity.isMap(node))
        return visitor.Map?.(key, node, path);
      if (identity.isSeq(node))
        return visitor.Seq?.(key, node, path);
      if (identity.isPair(node))
        return visitor.Pair?.(key, node, path);
      if (identity.isScalar(node))
        return visitor.Scalar?.(key, node, path);
      if (identity.isAlias(node))
        return visitor.Alias?.(key, node, path);
      return void 0;
    }
    function replaceNode(key, path, node) {
      const parent = path[path.length - 1];
      if (identity.isCollection(parent)) {
        parent.items[key] = node;
      } else if (identity.isPair(parent)) {
        if (key === "key")
          parent.key = node;
        else
          parent.value = node;
      } else if (identity.isDocument(parent)) {
        parent.contents = node;
      } else {
        const pt = identity.isAlias(parent) ? "alias" : "scalar";
        throw new Error(`Cannot replace node with ${pt} parent`);
      }
    }
    exports.visit = visit;
    exports.visitAsync = visitAsync;
  }
});

// node_modules/yaml/dist/doc/directives.js
var require_directives = __commonJS({
  "node_modules/yaml/dist/doc/directives.js"(exports) {
    "use strict";
    var identity = require_identity();
    var visit = require_visit();
    var escapeChars = {
      "!": "%21",
      ",": "%2C",
      "[": "%5B",
      "]": "%5D",
      "{": "%7B",
      "}": "%7D"
    };
    var escapeTagName = (tn) => tn.replace(/[!,[\]{}]/g, (ch) => escapeChars[ch]);
    var Directives = class _Directives {
      constructor(yaml, tags) {
        this.docStart = null;
        this.docEnd = false;
        this.yaml = Object.assign({}, _Directives.defaultYaml, yaml);
        this.tags = Object.assign({}, _Directives.defaultTags, tags);
      }
      clone() {
        const copy = new _Directives(this.yaml, this.tags);
        copy.docStart = this.docStart;
        return copy;
      }
      /**
       * During parsing, get a Directives instance for the current document and
       * update the stream state according to the current version's spec.
       */
      atDocument() {
        const res = new _Directives(this.yaml, this.tags);
        switch (this.yaml.version) {
          case "1.1":
            this.atNextDocument = true;
            break;
          case "1.2":
            this.atNextDocument = false;
            this.yaml = {
              explicit: _Directives.defaultYaml.explicit,
              version: "1.2"
            };
            this.tags = Object.assign({}, _Directives.defaultTags);
            break;
        }
        return res;
      }
      /**
       * @param onError - May be called even if the action was successful
       * @returns `true` on success
       */
      add(line, onError) {
        if (this.atNextDocument) {
          this.yaml = { explicit: _Directives.defaultYaml.explicit, version: "1.1" };
          this.tags = Object.assign({}, _Directives.defaultTags);
          this.atNextDocument = false;
        }
        const parts = line.trim().split(/[ \t]+/);
        const name = parts.shift();
        switch (name) {
          case "%TAG": {
            if (parts.length !== 2) {
              onError(0, "%TAG directive should contain exactly two parts");
              if (parts.length < 2)
                return false;
            }
            const [handle, prefix] = parts;
            this.tags[handle] = prefix;
            return true;
          }
          case "%YAML": {
            this.yaml.explicit = true;
            if (parts.length !== 1) {
              onError(0, "%YAML directive should contain exactly one part");
              return false;
            }
            const [version] = parts;
            if (version === "1.1" || version === "1.2") {
              this.yaml.version = version;
              return true;
            } else {
              const isValid = /^\d+\.\d+$/.test(version);
              onError(6, `Unsupported YAML version ${version}`, isValid);
              return false;
            }
          }
          default:
            onError(0, `Unknown directive ${name}`, true);
            return false;
        }
      }
      /**
       * Resolves a tag, matching handles to those defined in %TAG directives.
       *
       * @returns Resolved tag, which may also be the non-specific tag `'!'` or a
       *   `'!local'` tag, or `null` if unresolvable.
       */
      tagName(source, onError) {
        if (source === "!")
          return "!";
        if (source[0] !== "!") {
          onError(`Not a valid tag: ${source}`);
          return null;
        }
        if (source[1] === "<") {
          const verbatim = source.slice(2, -1);
          if (verbatim === "!" || verbatim === "!!") {
            onError(`Verbatim tags aren't resolved, so ${source} is invalid.`);
            return null;
          }
          if (source[source.length - 1] !== ">")
            onError("Verbatim tags must end with a >");
          return verbatim;
        }
        const [, handle, suffix] = source.match(/^(.*!)([^!]*)$/s);
        if (!suffix)
          onError(`The ${source} tag has no suffix`);
        const prefix = this.tags[handle];
        if (prefix) {
          try {
            return prefix + decodeURIComponent(suffix);
          } catch (error) {
            onError(String(error));
            return null;
          }
        }
        if (handle === "!")
          return source;
        onError(`Could not resolve tag: ${source}`);
        return null;
      }
      /**
       * Given a fully resolved tag, returns its printable string form,
       * taking into account current tag prefixes and defaults.
       */
      tagString(tag) {
        for (const [handle, prefix] of Object.entries(this.tags)) {
          if (tag.startsWith(prefix))
            return handle + escapeTagName(tag.substring(prefix.length));
        }
        return tag[0] === "!" ? tag : `!<${tag}>`;
      }
      toString(doc) {
        const lines = this.yaml.explicit ? [`%YAML ${this.yaml.version || "1.2"}`] : [];
        const tagEntries = Object.entries(this.tags);
        let tagNames;
        if (doc && tagEntries.length > 0 && identity.isNode(doc.contents)) {
          const tags = {};
          visit.visit(doc.contents, (_key, node) => {
            if (identity.isNode(node) && node.tag)
              tags[node.tag] = true;
          });
          tagNames = Object.keys(tags);
        } else
          tagNames = [];
        for (const [handle, prefix] of tagEntries) {
          if (handle === "!!" && prefix === "tag:yaml.org,2002:")
            continue;
          if (!doc || tagNames.some((tn) => tn.startsWith(prefix)))
            lines.push(`%TAG ${handle} ${prefix}`);
        }
        return lines.join("\n");
      }
    };
    Directives.defaultYaml = { explicit: false, version: "1.2" };
    Directives.defaultTags = { "!!": "tag:yaml.org,2002:" };
    exports.Directives = Directives;
  }
});

// node_modules/yaml/dist/doc/anchors.js
var require_anchors = __commonJS({
  "node_modules/yaml/dist/doc/anchors.js"(exports) {
    "use strict";
    var identity = require_identity();
    var visit = require_visit();
    function anchorIsValid(anchor) {
      if (/[\x00-\x19\s,[\]{}]/.test(anchor)) {
        const sa = JSON.stringify(anchor);
        const msg = `Anchor must not contain whitespace or control characters: ${sa}`;
        throw new Error(msg);
      }
      return true;
    }
    function anchorNames(root) {
      const anchors = /* @__PURE__ */ new Set();
      visit.visit(root, {
        Value(_key, node) {
          if (node.anchor)
            anchors.add(node.anchor);
        }
      });
      return anchors;
    }
    function findNewAnchor(prefix, exclude) {
      for (let i = 1; true; ++i) {
        const name = `${prefix}${i}`;
        if (!exclude.has(name))
          return name;
      }
    }
    function createNodeAnchors(doc, prefix) {
      const aliasObjects = [];
      const sourceObjects = /* @__PURE__ */ new Map();
      let prevAnchors = null;
      return {
        onAnchor: (source) => {
          aliasObjects.push(source);
          prevAnchors ?? (prevAnchors = anchorNames(doc));
          const anchor = findNewAnchor(prefix, prevAnchors);
          prevAnchors.add(anchor);
          return anchor;
        },
        /**
         * With circular references, the source node is only resolved after all
         * of its child nodes are. This is why anchors are set only after all of
         * the nodes have been created.
         */
        setAnchors: () => {
          for (const source of aliasObjects) {
            const ref = sourceObjects.get(source);
            if (typeof ref === "object" && ref.anchor && (identity.isScalar(ref.node) || identity.isCollection(ref.node))) {
              ref.node.anchor = ref.anchor;
            } else {
              const error = new Error("Failed to resolve repeated object (this should not happen)");
              error.source = source;
              throw error;
            }
          }
        },
        sourceObjects
      };
    }
    exports.anchorIsValid = anchorIsValid;
    exports.anchorNames = anchorNames;
    exports.createNodeAnchors = createNodeAnchors;
    exports.findNewAnchor = findNewAnchor;
  }
});

// node_modules/yaml/dist/doc/applyReviver.js
var require_applyReviver = __commonJS({
  "node_modules/yaml/dist/doc/applyReviver.js"(exports) {
    "use strict";
    function applyReviver(reviver, obj, key, val) {
      if (val && typeof val === "object") {
        if (Array.isArray(val)) {
          for (let i = 0, len = val.length; i < len; ++i) {
            const v0 = val[i];
            const v1 = applyReviver(reviver, val, String(i), v0);
            if (v1 === void 0)
              delete val[i];
            else if (v1 !== v0)
              val[i] = v1;
          }
        } else if (val instanceof Map) {
          for (const k of Array.from(val.keys())) {
            const v0 = val.get(k);
            const v1 = applyReviver(reviver, val, k, v0);
            if (v1 === void 0)
              val.delete(k);
            else if (v1 !== v0)
              val.set(k, v1);
          }
        } else if (val instanceof Set) {
          for (const v0 of Array.from(val)) {
            const v1 = applyReviver(reviver, val, v0, v0);
            if (v1 === void 0)
              val.delete(v0);
            else if (v1 !== v0) {
              val.delete(v0);
              val.add(v1);
            }
          }
        } else {
          for (const [k, v0] of Object.entries(val)) {
            const v1 = applyReviver(reviver, val, k, v0);
            if (v1 === void 0)
              delete val[k];
            else if (v1 !== v0)
              val[k] = v1;
          }
        }
      }
      return reviver.call(obj, key, val);
    }
    exports.applyReviver = applyReviver;
  }
});

// node_modules/yaml/dist/nodes/toJS.js
var require_toJS = __commonJS({
  "node_modules/yaml/dist/nodes/toJS.js"(exports) {
    "use strict";
    var identity = require_identity();
    function toJS(value, arg, ctx3) {
      if (Array.isArray(value))
        return value.map((v, i) => toJS(v, String(i), ctx3));
      if (value && typeof value.toJSON === "function") {
        if (!ctx3 || !identity.hasAnchor(value))
          return value.toJSON(arg, ctx3);
        const data = { aliasCount: 0, count: 1, res: void 0 };
        ctx3.anchors.set(value, data);
        ctx3.onCreate = (res2) => {
          data.res = res2;
          delete ctx3.onCreate;
        };
        const res = value.toJSON(arg, ctx3);
        if (ctx3.onCreate)
          ctx3.onCreate(res);
        return res;
      }
      if (typeof value === "bigint" && !ctx3?.keep)
        return Number(value);
      return value;
    }
    exports.toJS = toJS;
  }
});

// node_modules/yaml/dist/nodes/Node.js
var require_Node = __commonJS({
  "node_modules/yaml/dist/nodes/Node.js"(exports) {
    "use strict";
    var applyReviver = require_applyReviver();
    var identity = require_identity();
    var toJS = require_toJS();
    var NodeBase = class {
      constructor(type) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: type });
      }
      /** Create a copy of this node.  */
      clone() {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** A plain JavaScript representation of this node. */
      toJS(doc, { mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        if (!identity.isDocument(doc))
          throw new TypeError("A document argument is required");
        const ctx3 = {
          anchors: /* @__PURE__ */ new Map(),
          doc,
          keep: true,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this, "", ctx3);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx3.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
    };
    exports.NodeBase = NodeBase;
  }
});

// node_modules/yaml/dist/nodes/Alias.js
var require_Alias = __commonJS({
  "node_modules/yaml/dist/nodes/Alias.js"(exports) {
    "use strict";
    var anchors = require_anchors();
    var visit = require_visit();
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var Alias = class extends Node.NodeBase {
      constructor(source) {
        super(identity.ALIAS);
        this.source = source;
        Object.defineProperty(this, "tag", {
          set() {
            throw new Error("Alias nodes cannot have tags");
          }
        });
      }
      /**
       * Resolve the value of this alias within `doc`, finding the last
       * instance of the `source` anchor before this node.
       */
      resolve(doc, ctx3) {
        if (ctx3?.maxAliasCount === 0)
          throw new ReferenceError("Alias resolution is disabled");
        let nodes;
        if (ctx3?.aliasResolveCache) {
          nodes = ctx3.aliasResolveCache;
        } else {
          nodes = [];
          visit.visit(doc, {
            Node: (_key, node) => {
              if (identity.isAlias(node) || identity.hasAnchor(node))
                nodes.push(node);
            }
          });
          if (ctx3)
            ctx3.aliasResolveCache = nodes;
        }
        let found = void 0;
        for (const node of nodes) {
          if (node === this)
            break;
          if (node.anchor === this.source)
            found = node;
        }
        if (found && ctx3) {
          const { anchors: anchors2, doc: doc2, maxAliasCount } = ctx3;
          let data = anchors2.get(found);
          if (!data) {
            toJS.toJS(found, null, ctx3);
            data = anchors2.get(found);
          }
          if (data?.res === void 0) {
            const msg = "This should not happen: Alias anchor was not resolved?";
            throw new ReferenceError(msg);
          }
          if (maxAliasCount >= 0) {
            data.count += 1;
            if (data.aliasCount === 0)
              data.aliasCount = getAliasCount(doc2, found, anchors2);
            if (data.count * data.aliasCount > maxAliasCount) {
              const msg = "Excessive alias count indicates a resource exhaustion attack";
              throw new ReferenceError(msg);
            }
          }
        }
        return found;
      }
      toJSON(_arg, ctx3) {
        if (!ctx3)
          return { source: this.source };
        const source = this.resolve(ctx3.doc, ctx3);
        if (!source) {
          const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
          throw new ReferenceError(msg);
        }
        return ctx3.anchors.get(source).res;
      }
      toString(ctx3, _onComment, _onChompKeep) {
        const src = `*${this.source}`;
        if (ctx3) {
          anchors.anchorIsValid(this.source);
          if (ctx3.options.verifyAliasOrder && !ctx3.anchors.has(this.source)) {
            const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
            throw new Error(msg);
          }
          if (ctx3.implicitKey)
            return `${src} `;
        }
        return src;
      }
    };
    function getAliasCount(doc, node, anchors2) {
      if (identity.isAlias(node)) {
        const source = node.resolve(doc);
        const anchor = anchors2 && source && anchors2.get(source);
        return anchor ? anchor.count * anchor.aliasCount : 0;
      } else if (identity.isCollection(node)) {
        let count = 0;
        for (const item of node.items) {
          const c3 = getAliasCount(doc, item, anchors2);
          if (c3 > count)
            count = c3;
        }
        return count;
      } else if (identity.isPair(node)) {
        const kc = getAliasCount(doc, node.key, anchors2);
        const vc = getAliasCount(doc, node.value, anchors2);
        return Math.max(kc, vc);
      }
      return 1;
    }
    exports.Alias = Alias;
  }
});

// node_modules/yaml/dist/nodes/Scalar.js
var require_Scalar = __commonJS({
  "node_modules/yaml/dist/nodes/Scalar.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var isScalarValue = (value) => !value || typeof value !== "function" && typeof value !== "object";
    var Scalar = class extends Node.NodeBase {
      constructor(value) {
        super(identity.SCALAR);
        this.value = value;
      }
      toJSON(arg, ctx3) {
        return ctx3?.keep ? this.value : toJS.toJS(this.value, arg, ctx3);
      }
      toString() {
        return String(this.value);
      }
    };
    Scalar.BLOCK_FOLDED = "BLOCK_FOLDED";
    Scalar.BLOCK_LITERAL = "BLOCK_LITERAL";
    Scalar.PLAIN = "PLAIN";
    Scalar.QUOTE_DOUBLE = "QUOTE_DOUBLE";
    Scalar.QUOTE_SINGLE = "QUOTE_SINGLE";
    exports.Scalar = Scalar;
    exports.isScalarValue = isScalarValue;
  }
});

// node_modules/yaml/dist/doc/createNode.js
var require_createNode = __commonJS({
  "node_modules/yaml/dist/doc/createNode.js"(exports) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var defaultTagPrefix = "tag:yaml.org,2002:";
    function findTagObject(value, tagName, tags) {
      if (tagName) {
        const match = tags.filter((t) => t.tag === tagName);
        const tagObj = match.find((t) => !t.format) ?? match[0];
        if (!tagObj)
          throw new Error(`Tag ${tagName} not found`);
        return tagObj;
      }
      return tags.find((t) => t.identify?.(value) && !t.format);
    }
    function createNode2(value, tagName, ctx3) {
      if (identity.isDocument(value))
        value = value.contents;
      if (identity.isNode(value))
        return value;
      if (identity.isPair(value)) {
        const map = ctx3.schema[identity.MAP].createNode?.(ctx3.schema, null, ctx3);
        map.items.push(value);
        return map;
      }
      if (value instanceof String || value instanceof Number || value instanceof Boolean || typeof BigInt !== "undefined" && value instanceof BigInt) {
        value = value.valueOf();
      }
      const { aliasDuplicateObjects, onAnchor, onTagObj, schema, sourceObjects } = ctx3;
      let ref = void 0;
      if (aliasDuplicateObjects && value && typeof value === "object") {
        ref = sourceObjects.get(value);
        if (ref) {
          ref.anchor ?? (ref.anchor = onAnchor(value));
          return new Alias.Alias(ref.anchor);
        } else {
          ref = { anchor: null, node: null };
          sourceObjects.set(value, ref);
        }
      }
      if (tagName?.startsWith("!!"))
        tagName = defaultTagPrefix + tagName.slice(2);
      let tagObj = findTagObject(value, tagName, schema.tags);
      if (!tagObj) {
        if (value && typeof value.toJSON === "function") {
          value = value.toJSON();
        }
        if (!value || typeof value !== "object") {
          const node2 = new Scalar.Scalar(value);
          if (ref)
            ref.node = node2;
          return node2;
        }
        tagObj = value instanceof Map ? schema[identity.MAP] : Symbol.iterator in Object(value) ? schema[identity.SEQ] : schema[identity.MAP];
      }
      if (onTagObj) {
        onTagObj(tagObj);
        delete ctx3.onTagObj;
      }
      const node = tagObj?.createNode ? tagObj.createNode(ctx3.schema, value, ctx3) : typeof tagObj?.nodeClass?.from === "function" ? tagObj.nodeClass.from(ctx3.schema, value, ctx3) : new Scalar.Scalar(value);
      if (tagName)
        node.tag = tagName;
      else if (!tagObj.default)
        node.tag = tagObj.tag;
      if (ref)
        ref.node = node;
      return node;
    }
    exports.createNode = createNode2;
  }
});

// node_modules/yaml/dist/nodes/Collection.js
var require_Collection = __commonJS({
  "node_modules/yaml/dist/nodes/Collection.js"(exports) {
    "use strict";
    var createNode2 = require_createNode();
    var identity = require_identity();
    var Node = require_Node();
    function collectionFromPath(schema, path, value) {
      let v = value;
      for (let i = path.length - 1; i >= 0; --i) {
        const k = path[i];
        if (typeof k === "number" && Number.isInteger(k) && k >= 0) {
          const a = [];
          a[k] = v;
          v = a;
        } else {
          v = /* @__PURE__ */ new Map([[k, v]]);
        }
      }
      return createNode2.createNode(v, void 0, {
        aliasDuplicateObjects: false,
        keepUndefined: false,
        onAnchor: () => {
          throw new Error("This should not happen, please report a bug.");
        },
        schema,
        sourceObjects: /* @__PURE__ */ new Map()
      });
    }
    var isEmptyPath = (path) => path == null || typeof path === "object" && !!path[Symbol.iterator]().next().done;
    var Collection = class extends Node.NodeBase {
      constructor(type, schema) {
        super(type);
        Object.defineProperty(this, "schema", {
          value: schema,
          configurable: true,
          enumerable: false,
          writable: true
        });
      }
      /**
       * Create a copy of this collection.
       *
       * @param schema - If defined, overwrites the original's schema
       */
      clone(schema) {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (schema)
          copy.schema = schema;
        copy.items = copy.items.map((it) => identity.isNode(it) || identity.isPair(it) ? it.clone(schema) : it);
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /**
       * Adds a value to the collection. For `!!map` and `!!omap` the value must
       * be a Pair instance or a `{ key, value }` object, which may not have a key
       * that already exists in the map.
       */
      addIn(path, value) {
        if (isEmptyPath(path))
          this.add(value);
        else {
          const [key, ...rest] = path;
          const node = this.get(key, true);
          if (identity.isCollection(node))
            node.addIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
      /**
       * Removes a value from the collection.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path) {
        const [key, ...rest] = path;
        if (rest.length === 0)
          return this.delete(key);
        const node = this.get(key, true);
        if (identity.isCollection(node))
          return node.deleteIn(rest);
        else
          throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path, keepScalar) {
        const [key, ...rest] = path;
        const node = this.get(key, true);
        if (rest.length === 0)
          return !keepScalar && identity.isScalar(node) ? node.value : node;
        else
          return identity.isCollection(node) ? node.getIn(rest, keepScalar) : void 0;
      }
      hasAllNullValues(allowScalar) {
        return this.items.every((node) => {
          if (!identity.isPair(node))
            return false;
          const n = node.value;
          return n == null || allowScalar && identity.isScalar(n) && n.value == null && !n.commentBefore && !n.comment && !n.tag;
        });
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       */
      hasIn(path) {
        const [key, ...rest] = path;
        if (rest.length === 0)
          return this.has(key);
        const node = this.get(key, true);
        return identity.isCollection(node) ? node.hasIn(rest) : false;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path, value) {
        const [key, ...rest] = path;
        if (rest.length === 0) {
          this.set(key, value);
        } else {
          const node = this.get(key, true);
          if (identity.isCollection(node))
            node.setIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
    };
    exports.Collection = Collection;
    exports.collectionFromPath = collectionFromPath;
    exports.isEmptyPath = isEmptyPath;
  }
});

// node_modules/yaml/dist/stringify/stringifyComment.js
var require_stringifyComment = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyComment.js"(exports) {
    "use strict";
    var stringifyComment = (str2) => str2.replace(/^(?!$)(?: $)?/gm, "#");
    function indentComment(comment, indent) {
      if (/^\n+$/.test(comment))
        return comment.substring(1);
      return indent ? comment.replace(/^(?! *$)/gm, indent) : comment;
    }
    var lineComment = (str2, indent, comment) => str2.endsWith("\n") ? indentComment(comment, indent) : comment.includes("\n") ? "\n" + indentComment(comment, indent) : (str2.endsWith(" ") ? "" : " ") + comment;
    exports.indentComment = indentComment;
    exports.lineComment = lineComment;
    exports.stringifyComment = stringifyComment;
  }
});

// node_modules/yaml/dist/stringify/foldFlowLines.js
var require_foldFlowLines = __commonJS({
  "node_modules/yaml/dist/stringify/foldFlowLines.js"(exports) {
    "use strict";
    var FOLD_FLOW = "flow";
    var FOLD_BLOCK = "block";
    var FOLD_QUOTED = "quoted";
    function foldFlowLines(text, indent, mode = "flow", { indentAtStart, lineWidth = 80, minContentWidth = 20, onFold, onOverflow } = {}) {
      if (!lineWidth || lineWidth < 0)
        return text;
      if (lineWidth < minContentWidth)
        minContentWidth = 0;
      const endStep = Math.max(1 + minContentWidth, 1 + lineWidth - indent.length);
      if (text.length <= endStep)
        return text;
      const folds = [];
      const escapedFolds = {};
      let end = lineWidth - indent.length;
      if (typeof indentAtStart === "number") {
        if (indentAtStart > lineWidth - Math.max(2, minContentWidth))
          folds.push(0);
        else
          end = lineWidth - indentAtStart;
      }
      let split = void 0;
      let prev = void 0;
      let overflow = false;
      let i = -1;
      let escStart = -1;
      let escEnd = -1;
      if (mode === FOLD_BLOCK) {
        i = consumeMoreIndentedLines(text, i, indent.length);
        if (i !== -1)
          end = i + endStep;
      }
      for (let ch; ch = text[i += 1]; ) {
        if (mode === FOLD_QUOTED && ch === "\\") {
          escStart = i;
          switch (text[i + 1]) {
            case "x":
              i += 3;
              break;
            case "u":
              i += 5;
              break;
            case "U":
              i += 9;
              break;
            default:
              i += 1;
          }
          escEnd = i;
        }
        if (ch === "\n") {
          if (mode === FOLD_BLOCK)
            i = consumeMoreIndentedLines(text, i, indent.length);
          end = i + indent.length + endStep;
          split = void 0;
        } else {
          if (ch === " " && prev && prev !== " " && prev !== "\n" && prev !== "	") {
            const next = text[i + 1];
            if (next && next !== " " && next !== "\n" && next !== "	")
              split = i;
          }
          if (i >= end) {
            if (split) {
              folds.push(split);
              end = split + endStep;
              split = void 0;
            } else if (mode === FOLD_QUOTED) {
              while (prev === " " || prev === "	") {
                prev = ch;
                ch = text[i += 1];
                overflow = true;
              }
              const j = i > escEnd + 1 ? i - 2 : escStart - 1;
              if (escapedFolds[j])
                return text;
              folds.push(j);
              escapedFolds[j] = true;
              end = j + endStep;
              split = void 0;
            } else {
              overflow = true;
            }
          }
        }
        prev = ch;
      }
      if (overflow && onOverflow)
        onOverflow();
      if (folds.length === 0)
        return text;
      if (onFold)
        onFold();
      let res = text.slice(0, folds[0]);
      for (let i2 = 0; i2 < folds.length; ++i2) {
        const fold = folds[i2];
        const end2 = folds[i2 + 1] || text.length;
        if (fold === 0)
          res = `
${indent}${text.slice(0, end2)}`;
        else {
          if (mode === FOLD_QUOTED && escapedFolds[fold])
            res += `${text[fold]}\\`;
          res += `
${indent}${text.slice(fold + 1, end2)}`;
        }
      }
      return res;
    }
    function consumeMoreIndentedLines(text, i, indent) {
      let end = i;
      let start = i + 1;
      let ch = text[start];
      while (ch === " " || ch === "	") {
        if (i < start + indent) {
          ch = text[++i];
        } else {
          do {
            ch = text[++i];
          } while (ch && ch !== "\n");
          end = i;
          start = i + 1;
          ch = text[start];
        }
      }
      return end;
    }
    exports.FOLD_BLOCK = FOLD_BLOCK;
    exports.FOLD_FLOW = FOLD_FLOW;
    exports.FOLD_QUOTED = FOLD_QUOTED;
    exports.foldFlowLines = foldFlowLines;
  }
});

// node_modules/yaml/dist/stringify/stringifyString.js
var require_stringifyString = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyString.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var foldFlowLines = require_foldFlowLines();
    var getFoldOptions = (ctx3, isBlock) => ({
      indentAtStart: isBlock ? ctx3.indent.length : ctx3.indentAtStart,
      lineWidth: ctx3.options.lineWidth,
      minContentWidth: ctx3.options.minContentWidth
    });
    var containsDocumentMarker = (str2) => /^(%|---|\.\.\.)/m.test(str2);
    function lineLengthOverLimit(str2, lineWidth, indentLength) {
      if (!lineWidth || lineWidth < 0)
        return false;
      const limit = lineWidth - indentLength;
      const strLen = str2.length;
      if (strLen <= limit)
        return false;
      for (let i = 0, start = 0; i < strLen; ++i) {
        if (str2[i] === "\n") {
          if (i - start > limit)
            return true;
          start = i + 1;
          if (strLen - start <= limit)
            return false;
        }
      }
      return true;
    }
    function doubleQuotedString(value, ctx3) {
      const json = JSON.stringify(value);
      if (ctx3.options.doubleQuotedAsJSON)
        return json;
      const { implicitKey } = ctx3;
      const minMultiLineLength = ctx3.options.doubleQuotedMinMultiLineLength;
      const indent = ctx3.indent || (containsDocumentMarker(value) ? "  " : "");
      let str2 = "";
      let start = 0;
      for (let i = 0, ch = json[i]; ch; ch = json[++i]) {
        if (ch === " " && json[i + 1] === "\\" && json[i + 2] === "n") {
          str2 += json.slice(start, i) + "\\ ";
          i += 1;
          start = i;
          ch = "\\";
        }
        if (ch === "\\")
          switch (json[i + 1]) {
            case "u":
              {
                str2 += json.slice(start, i);
                const code = json.substr(i + 2, 4);
                switch (code) {
                  case "0000":
                    str2 += "\\0";
                    break;
                  case "0007":
                    str2 += "\\a";
                    break;
                  case "000b":
                    str2 += "\\v";
                    break;
                  case "001b":
                    str2 += "\\e";
                    break;
                  case "0085":
                    str2 += "\\N";
                    break;
                  case "00a0":
                    str2 += "\\_";
                    break;
                  case "2028":
                    str2 += "\\L";
                    break;
                  case "2029":
                    str2 += "\\P";
                    break;
                  default:
                    if (code.substr(0, 2) === "00")
                      str2 += "\\x" + code.substr(2);
                    else
                      str2 += json.substr(i, 6);
                }
                i += 5;
                start = i + 1;
              }
              break;
            case "n":
              if (implicitKey || json[i + 2] === '"' || json.length < minMultiLineLength) {
                i += 1;
              } else {
                str2 += json.slice(start, i) + "\n\n";
                while (json[i + 2] === "\\" && json[i + 3] === "n" && json[i + 4] !== '"') {
                  str2 += "\n";
                  i += 2;
                }
                str2 += indent;
                if (json[i + 2] === " ")
                  str2 += "\\";
                i += 1;
                start = i + 1;
              }
              break;
            default:
              i += 1;
          }
      }
      str2 = start ? str2 + json.slice(start) : json;
      return implicitKey ? str2 : foldFlowLines.foldFlowLines(str2, indent, foldFlowLines.FOLD_QUOTED, getFoldOptions(ctx3, false));
    }
    function singleQuotedString(value, ctx3) {
      if (ctx3.options.singleQuote === false || ctx3.implicitKey && value.includes("\n") || /[ \t]\n|\n[ \t]/.test(value))
        return doubleQuotedString(value, ctx3);
      const indent = ctx3.indent || (containsDocumentMarker(value) ? "  " : "");
      const res = "'" + value.replace(/'/g, "''").replace(/\n+/g, `$&
${indent}`) + "'";
      return ctx3.implicitKey ? res : foldFlowLines.foldFlowLines(res, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx3, false));
    }
    function quotedString(value, ctx3) {
      const { singleQuote } = ctx3.options;
      let qs;
      if (singleQuote === false)
        qs = doubleQuotedString;
      else {
        const hasDouble = value.includes('"');
        const hasSingle = value.includes("'");
        if (hasDouble && !hasSingle)
          qs = singleQuotedString;
        else if (hasSingle && !hasDouble)
          qs = doubleQuotedString;
        else
          qs = singleQuote ? singleQuotedString : doubleQuotedString;
      }
      return qs(value, ctx3);
    }
    var blockEndNewlines;
    try {
      blockEndNewlines = new RegExp("(^|(?<!\n))\n+(?!\n|$)", "g");
    } catch {
      blockEndNewlines = /\n+(?!\n|$)/g;
    }
    function blockString({ comment, type, value }, ctx3, onComment, onChompKeep) {
      const { blockQuote, commentString, lineWidth } = ctx3.options;
      if (!blockQuote || /\n[\t ]+$/.test(value)) {
        return quotedString(value, ctx3);
      }
      const indent = ctx3.indent || (ctx3.forceBlockIndent || containsDocumentMarker(value) ? "  " : "");
      const literal = blockQuote === "literal" ? true : blockQuote === "folded" || type === Scalar.Scalar.BLOCK_FOLDED ? false : type === Scalar.Scalar.BLOCK_LITERAL ? true : !lineLengthOverLimit(value, lineWidth, indent.length);
      if (!value)
        return literal ? "|\n" : ">\n";
      let chomp;
      let endStart;
      for (endStart = value.length; endStart > 0; --endStart) {
        const ch = value[endStart - 1];
        if (ch !== "\n" && ch !== "	" && ch !== " ")
          break;
      }
      let end = value.substring(endStart);
      const endNlPos = end.indexOf("\n");
      if (endNlPos === -1) {
        chomp = "-";
      } else if (value === end || endNlPos !== end.length - 1) {
        chomp = "+";
        if (onChompKeep)
          onChompKeep();
      } else {
        chomp = "";
      }
      if (end) {
        value = value.slice(0, -end.length);
        if (end[end.length - 1] === "\n")
          end = end.slice(0, -1);
        end = end.replace(blockEndNewlines, `$&${indent}`);
      }
      let startWithSpace = false;
      let startEnd;
      let startNlPos = -1;
      for (startEnd = 0; startEnd < value.length; ++startEnd) {
        const ch = value[startEnd];
        if (ch === " ")
          startWithSpace = true;
        else if (ch === "\n")
          startNlPos = startEnd;
        else
          break;
      }
      let start = value.substring(0, startNlPos < startEnd ? startNlPos + 1 : startEnd);
      if (start) {
        value = value.substring(start.length);
        start = start.replace(/\n+/g, `$&${indent}`);
      }
      const indentSize = indent ? "2" : "1";
      let header = (startWithSpace ? indentSize : "") + chomp;
      if (comment) {
        header += " " + commentString(comment.replace(/ ?[\r\n]+/g, " "));
        if (onComment)
          onComment();
      }
      if (!literal) {
        const foldedValue = value.replace(/\n+/g, "\n$&").replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g, "$1$2").replace(/\n+/g, `$&${indent}`);
        let literalFallback = false;
        const foldOptions = getFoldOptions(ctx3, true);
        if (blockQuote !== "folded" && type !== Scalar.Scalar.BLOCK_FOLDED) {
          foldOptions.onOverflow = () => {
            literalFallback = true;
          };
        }
        const body = foldFlowLines.foldFlowLines(`${start}${foldedValue}${end}`, indent, foldFlowLines.FOLD_BLOCK, foldOptions);
        if (!literalFallback)
          return `>${header}
${indent}${body}`;
      }
      value = value.replace(/\n+/g, `$&${indent}`);
      return `|${header}
${indent}${start}${value}${end}`;
    }
    function plainString(item, ctx3, onComment, onChompKeep) {
      const { type, value } = item;
      const { actualString, implicitKey, indent, indentStep, inFlow } = ctx3;
      if (implicitKey && value.includes("\n") || inFlow && /[[\]{},]/.test(value)) {
        return quotedString(value, ctx3);
      }
      if (/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(value)) {
        return implicitKey || inFlow || !value.includes("\n") ? quotedString(value, ctx3) : blockString(item, ctx3, onComment, onChompKeep);
      }
      if (!implicitKey && !inFlow && type !== Scalar.Scalar.PLAIN && value.includes("\n")) {
        return blockString(item, ctx3, onComment, onChompKeep);
      }
      if (containsDocumentMarker(value)) {
        if (indent === "") {
          ctx3.forceBlockIndent = true;
          return blockString(item, ctx3, onComment, onChompKeep);
        } else if (implicitKey && indent === indentStep) {
          return quotedString(value, ctx3);
        }
      }
      const str2 = value.replace(/\n+/g, `$&
${indent}`);
      if (actualString) {
        const test = (tag) => tag.default && tag.tag !== "tag:yaml.org,2002:str" && tag.test?.test(str2);
        const { compat, tags } = ctx3.doc.schema;
        if (tags.some(test) || compat?.some(test))
          return quotedString(value, ctx3);
      }
      return implicitKey ? str2 : foldFlowLines.foldFlowLines(str2, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx3, false));
    }
    function stringifyString(item, ctx3, onComment, onChompKeep) {
      const { implicitKey, inFlow } = ctx3;
      const ss = typeof item.value === "string" ? item : Object.assign({}, item, { value: String(item.value) });
      let { type } = item;
      if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
        if (/[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(ss.value))
          type = Scalar.Scalar.QUOTE_DOUBLE;
      }
      const _stringify = (_type) => {
        switch (_type) {
          case Scalar.Scalar.BLOCK_FOLDED:
          case Scalar.Scalar.BLOCK_LITERAL:
            return implicitKey || inFlow ? quotedString(ss.value, ctx3) : blockString(ss, ctx3, onComment, onChompKeep);
          case Scalar.Scalar.QUOTE_DOUBLE:
            return doubleQuotedString(ss.value, ctx3);
          case Scalar.Scalar.QUOTE_SINGLE:
            return singleQuotedString(ss.value, ctx3);
          case Scalar.Scalar.PLAIN:
            return plainString(ss, ctx3, onComment, onChompKeep);
          default:
            return null;
        }
      };
      let res = _stringify(type);
      if (res === null) {
        const { defaultKeyType, defaultStringType } = ctx3.options;
        const t = implicitKey && defaultKeyType || defaultStringType;
        res = _stringify(t);
        if (res === null)
          throw new Error(`Unsupported default string type ${t}`);
      }
      return res;
    }
    exports.stringifyString = stringifyString;
  }
});

// node_modules/yaml/dist/stringify/stringify.js
var require_stringify = __commonJS({
  "node_modules/yaml/dist/stringify/stringify.js"(exports) {
    "use strict";
    var anchors = require_anchors();
    var identity = require_identity();
    var stringifyComment = require_stringifyComment();
    var stringifyString = require_stringifyString();
    function createStringifyContext(doc, options) {
      const opt2 = Object.assign({
        blockQuote: true,
        commentString: stringifyComment.stringifyComment,
        defaultKeyType: null,
        defaultStringType: "PLAIN",
        directives: null,
        doubleQuotedAsJSON: false,
        doubleQuotedMinMultiLineLength: 40,
        falseStr: "false",
        flowCollectionPadding: true,
        indentSeq: true,
        lineWidth: 80,
        minContentWidth: 20,
        nullStr: "null",
        simpleKeys: false,
        singleQuote: null,
        trailingComma: false,
        trueStr: "true",
        verifyAliasOrder: true
      }, doc.schema.toStringOptions, options);
      let inFlow;
      switch (opt2.collectionStyle) {
        case "block":
          inFlow = false;
          break;
        case "flow":
          inFlow = true;
          break;
        default:
          inFlow = null;
      }
      return {
        anchors: /* @__PURE__ */ new Set(),
        doc,
        flowCollectionPadding: opt2.flowCollectionPadding ? " " : "",
        indent: "",
        indentStep: typeof opt2.indent === "number" ? " ".repeat(opt2.indent) : "  ",
        inFlow,
        options: opt2
      };
    }
    function getTagObject(tags, item) {
      if (item.tag) {
        const match = tags.filter((t) => t.tag === item.tag);
        if (match.length > 0)
          return match.find((t) => t.format === item.format) ?? match[0];
      }
      let tagObj = void 0;
      let obj;
      if (identity.isScalar(item)) {
        obj = item.value;
        let match = tags.filter((t) => t.identify?.(obj));
        if (match.length > 1) {
          const testMatch = match.filter((t) => t.test);
          if (testMatch.length > 0)
            match = testMatch;
        }
        tagObj = match.find((t) => t.format === item.format) ?? match.find((t) => !t.format);
      } else {
        obj = item;
        tagObj = tags.find((t) => t.nodeClass && obj instanceof t.nodeClass);
      }
      if (!tagObj) {
        const name = obj?.constructor?.name ?? (obj === null ? "null" : typeof obj);
        throw new Error(`Tag not resolved for ${name} value`);
      }
      return tagObj;
    }
    function stringifyProps(node, tagObj, { anchors: anchors$1, doc }) {
      if (!doc.directives)
        return "";
      const props = [];
      const anchor = (identity.isScalar(node) || identity.isCollection(node)) && node.anchor;
      if (anchor && anchors.anchorIsValid(anchor)) {
        anchors$1.add(anchor);
        props.push(`&${anchor}`);
      }
      const tag = node.tag ?? (tagObj.default ? null : tagObj.tag);
      if (tag)
        props.push(doc.directives.tagString(tag));
      return props.join(" ");
    }
    function stringify(item, ctx3, onComment, onChompKeep) {
      if (identity.isPair(item))
        return item.toString(ctx3, onComment, onChompKeep);
      if (identity.isAlias(item)) {
        if (ctx3.doc.directives)
          return item.toString(ctx3);
        if (ctx3.resolvedAliases?.has(item)) {
          throw new TypeError(`Cannot stringify circular structure without alias nodes`);
        } else {
          if (ctx3.resolvedAliases)
            ctx3.resolvedAliases.add(item);
          else
            ctx3.resolvedAliases = /* @__PURE__ */ new Set([item]);
          item = item.resolve(ctx3.doc);
        }
      }
      let tagObj = void 0;
      const node = identity.isNode(item) ? item : ctx3.doc.createNode(item, { onTagObj: (o) => tagObj = o });
      tagObj ?? (tagObj = getTagObject(ctx3.doc.schema.tags, node));
      const props = stringifyProps(node, tagObj, ctx3);
      if (props.length > 0)
        ctx3.indentAtStart = (ctx3.indentAtStart ?? 0) + props.length + 1;
      const str2 = typeof tagObj.stringify === "function" ? tagObj.stringify(node, ctx3, onComment, onChompKeep) : identity.isScalar(node) ? stringifyString.stringifyString(node, ctx3, onComment, onChompKeep) : node.toString(ctx3, onComment, onChompKeep);
      if (!props)
        return str2;
      return identity.isScalar(node) || str2[0] === "{" || str2[0] === "[" ? `${props} ${str2}` : `${props}
${ctx3.indent}${str2}`;
    }
    exports.createStringifyContext = createStringifyContext;
    exports.stringify = stringify;
  }
});

// node_modules/yaml/dist/stringify/stringifyPair.js
var require_stringifyPair = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyPair.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyPair({ key, value }, ctx3, onComment, onChompKeep) {
      const { allNullValues, doc, indent, indentStep, options: { commentString, indentSeq, simpleKeys } } = ctx3;
      let keyComment = identity.isNode(key) && key.comment || null;
      if (simpleKeys) {
        if (keyComment) {
          throw new Error("With simple keys, key nodes cannot have comments");
        }
        if (identity.isCollection(key) || !identity.isNode(key) && typeof key === "object") {
          const msg = "With simple keys, collection cannot be used as a key value";
          throw new Error(msg);
        }
      }
      let explicitKey = !simpleKeys && (!key || keyComment && value == null && !ctx3.inFlow || identity.isCollection(key) || (identity.isScalar(key) ? key.type === Scalar.Scalar.BLOCK_FOLDED || key.type === Scalar.Scalar.BLOCK_LITERAL : typeof key === "object"));
      ctx3 = Object.assign({}, ctx3, {
        allNullValues: false,
        implicitKey: !explicitKey && (simpleKeys || !allNullValues),
        indent: indent + indentStep
      });
      let keyCommentDone = false;
      let chompKeep = false;
      let str2 = stringify.stringify(key, ctx3, () => keyCommentDone = true, () => chompKeep = true);
      if (!explicitKey && !ctx3.inFlow && str2.length > 1024) {
        if (simpleKeys)
          throw new Error("With simple keys, single line scalar must not span more than 1024 characters");
        explicitKey = true;
      }
      if (ctx3.inFlow) {
        if (allNullValues || value == null) {
          if (keyCommentDone && onComment)
            onComment();
          return str2 === "" ? "?" : explicitKey ? `? ${str2}` : str2;
        }
      } else if (allNullValues && !simpleKeys || value == null && explicitKey) {
        str2 = `? ${str2}`;
        if (keyComment && !keyCommentDone) {
          str2 += stringifyComment.lineComment(str2, ctx3.indent, commentString(keyComment));
        } else if (chompKeep && onChompKeep)
          onChompKeep();
        return str2;
      }
      if (keyCommentDone)
        keyComment = null;
      if (explicitKey) {
        if (keyComment)
          str2 += stringifyComment.lineComment(str2, ctx3.indent, commentString(keyComment));
        str2 = `? ${str2}
${indent}:`;
      } else {
        str2 = `${str2}:`;
        if (keyComment)
          str2 += stringifyComment.lineComment(str2, ctx3.indent, commentString(keyComment));
      }
      let vsb, vcb, valueComment;
      if (identity.isNode(value)) {
        vsb = !!value.spaceBefore;
        vcb = value.commentBefore;
        valueComment = value.comment;
      } else {
        vsb = false;
        vcb = null;
        valueComment = null;
        if (value && typeof value === "object")
          value = doc.createNode(value);
      }
      ctx3.implicitKey = false;
      if (!explicitKey && !keyComment && identity.isScalar(value))
        ctx3.indentAtStart = str2.length + 1;
      chompKeep = false;
      if (!indentSeq && indentStep.length >= 2 && !ctx3.inFlow && !explicitKey && identity.isSeq(value) && !value.flow && !value.tag && !value.anchor) {
        ctx3.indent = ctx3.indent.substring(2);
      }
      let valueCommentDone = false;
      const valueStr = stringify.stringify(value, ctx3, () => valueCommentDone = true, () => chompKeep = true);
      let ws = " ";
      if (keyComment || vsb || vcb) {
        ws = vsb ? "\n" : "";
        if (vcb) {
          const cs = commentString(vcb);
          ws += `
${stringifyComment.indentComment(cs, ctx3.indent)}`;
        }
        if (valueStr === "" && !ctx3.inFlow) {
          if (ws === "\n" && valueComment)
            ws = "\n\n";
        } else {
          ws += `
${ctx3.indent}`;
        }
      } else if (!explicitKey && identity.isCollection(value)) {
        const vs0 = valueStr[0];
        const nl0 = valueStr.indexOf("\n");
        const hasNewline = nl0 !== -1;
        const flow = ctx3.inFlow ?? value.flow ?? value.items.length === 0;
        if (hasNewline || !flow) {
          let hasPropsLine = false;
          if (hasNewline && (vs0 === "&" || vs0 === "!")) {
            let sp0 = valueStr.indexOf(" ");
            if (vs0 === "&" && sp0 !== -1 && sp0 < nl0 && valueStr[sp0 + 1] === "!") {
              sp0 = valueStr.indexOf(" ", sp0 + 1);
            }
            if (sp0 === -1 || nl0 < sp0)
              hasPropsLine = true;
          }
          if (!hasPropsLine)
            ws = `
${ctx3.indent}`;
        }
      } else if (valueStr === "" || valueStr[0] === "\n") {
        ws = "";
      }
      str2 += ws + valueStr;
      if (ctx3.inFlow) {
        if (valueCommentDone && onComment)
          onComment();
      } else if (valueComment && !valueCommentDone) {
        str2 += stringifyComment.lineComment(str2, ctx3.indent, commentString(valueComment));
      } else if (chompKeep && onChompKeep) {
        onChompKeep();
      }
      return str2;
    }
    exports.stringifyPair = stringifyPair;
  }
});

// node_modules/yaml/dist/log.js
var require_log = __commonJS({
  "node_modules/yaml/dist/log.js"(exports) {
    "use strict";
    var node_process = __require("process");
    function debug(logLevel, ...messages) {
      if (logLevel === "debug")
        console.log(...messages);
    }
    function warn(logLevel, warning) {
      if (logLevel === "debug" || logLevel === "warn") {
        if (typeof node_process.emitWarning === "function")
          node_process.emitWarning(warning);
        else
          console.warn(warning);
      }
    }
    exports.debug = debug;
    exports.warn = warn;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/merge.js
var require_merge = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/merge.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var MERGE_KEY = "<<";
    var merge = {
      identify: (value) => value === MERGE_KEY || typeof value === "symbol" && value.description === MERGE_KEY,
      default: "key",
      tag: "tag:yaml.org,2002:merge",
      test: /^<<$/,
      resolve: () => Object.assign(new Scalar.Scalar(Symbol(MERGE_KEY)), {
        addToJSMap: addMergeToJSMap
      }),
      stringify: () => MERGE_KEY
    };
    var isMergeKey = (ctx3, key) => (merge.identify(key) || identity.isScalar(key) && (!key.type || key.type === Scalar.Scalar.PLAIN) && merge.identify(key.value)) && ctx3?.doc.schema.tags.some((tag) => tag.tag === merge.tag && tag.default);
    function addMergeToJSMap(ctx3, map, value) {
      const source = resolveAliasValue(ctx3, value);
      if (identity.isSeq(source))
        for (const it of source.items)
          mergeValue(ctx3, map, it);
      else if (Array.isArray(source))
        for (const it of source)
          mergeValue(ctx3, map, it);
      else
        mergeValue(ctx3, map, source);
    }
    function mergeValue(ctx3, map, value) {
      const source = resolveAliasValue(ctx3, value);
      if (!identity.isMap(source))
        throw new Error("Merge sources must be maps or map aliases");
      const srcMap = source.toJSON(null, ctx3, Map);
      for (const [key, value2] of srcMap) {
        if (map instanceof Map) {
          if (!map.has(key))
            map.set(key, value2);
        } else if (map instanceof Set) {
          map.add(key);
        } else if (!Object.prototype.hasOwnProperty.call(map, key)) {
          Object.defineProperty(map, key, {
            value: value2,
            writable: true,
            enumerable: true,
            configurable: true
          });
        }
      }
      return map;
    }
    function resolveAliasValue(ctx3, value) {
      return ctx3 && identity.isAlias(value) ? value.resolve(ctx3.doc, ctx3) : value;
    }
    exports.addMergeToJSMap = addMergeToJSMap;
    exports.isMergeKey = isMergeKey;
    exports.merge = merge;
  }
});

// node_modules/yaml/dist/nodes/addPairToJSMap.js
var require_addPairToJSMap = __commonJS({
  "node_modules/yaml/dist/nodes/addPairToJSMap.js"(exports) {
    "use strict";
    var log2 = require_log();
    var merge = require_merge();
    var stringify = require_stringify();
    var identity = require_identity();
    var toJS = require_toJS();
    function addPairToJSMap(ctx3, map, { key, value }) {
      if (identity.isNode(key) && key.addToJSMap)
        key.addToJSMap(ctx3, map, value);
      else if (merge.isMergeKey(ctx3, key))
        merge.addMergeToJSMap(ctx3, map, value);
      else {
        const jsKey = toJS.toJS(key, "", ctx3);
        if (map instanceof Map) {
          map.set(jsKey, toJS.toJS(value, jsKey, ctx3));
        } else if (map instanceof Set) {
          map.add(jsKey);
        } else {
          const stringKey = stringifyKey(key, jsKey, ctx3);
          const jsValue = toJS.toJS(value, stringKey, ctx3);
          if (stringKey in map)
            Object.defineProperty(map, stringKey, {
              value: jsValue,
              writable: true,
              enumerable: true,
              configurable: true
            });
          else
            map[stringKey] = jsValue;
        }
      }
      return map;
    }
    function stringifyKey(key, jsKey, ctx3) {
      if (jsKey === null)
        return "";
      if (typeof jsKey !== "object")
        return String(jsKey);
      if (identity.isNode(key) && ctx3?.doc) {
        const strCtx = stringify.createStringifyContext(ctx3.doc, {});
        strCtx.anchors = /* @__PURE__ */ new Set();
        for (const node of ctx3.anchors.keys())
          strCtx.anchors.add(node.anchor);
        strCtx.inFlow = true;
        strCtx.inStringifyKey = true;
        const strKey = key.toString(strCtx);
        if (!ctx3.mapKeyWarned) {
          let jsonStr = JSON.stringify(strKey);
          if (jsonStr.length > 40)
            jsonStr = jsonStr.substring(0, 36) + '..."';
          log2.warn(ctx3.doc.options.logLevel, `Keys with collection values will be stringified due to JS Object restrictions: ${jsonStr}. Set mapAsMap: true to use object keys.`);
          ctx3.mapKeyWarned = true;
        }
        return strKey;
      }
      return JSON.stringify(jsKey);
    }
    exports.addPairToJSMap = addPairToJSMap;
  }
});

// node_modules/yaml/dist/nodes/Pair.js
var require_Pair = __commonJS({
  "node_modules/yaml/dist/nodes/Pair.js"(exports) {
    "use strict";
    var createNode2 = require_createNode();
    var stringifyPair = require_stringifyPair();
    var addPairToJSMap = require_addPairToJSMap();
    var identity = require_identity();
    function createPair(key, value, ctx3) {
      const k = createNode2.createNode(key, void 0, ctx3);
      const v = createNode2.createNode(value, void 0, ctx3);
      return new Pair(k, v);
    }
    var Pair = class _Pair {
      constructor(key, value = null) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.PAIR });
        this.key = key;
        this.value = value;
      }
      clone(schema) {
        let { key, value } = this;
        if (identity.isNode(key))
          key = key.clone(schema);
        if (identity.isNode(value))
          value = value.clone(schema);
        return new _Pair(key, value);
      }
      toJSON(_, ctx3) {
        const pair = ctx3?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        return addPairToJSMap.addPairToJSMap(ctx3, pair, this);
      }
      toString(ctx3, onComment, onChompKeep) {
        return ctx3?.doc ? stringifyPair.stringifyPair(this, ctx3, onComment, onChompKeep) : JSON.stringify(this);
      }
    };
    exports.Pair = Pair;
    exports.createPair = createPair;
  }
});

// node_modules/yaml/dist/stringify/stringifyCollection.js
var require_stringifyCollection = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyCollection.js"(exports) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyCollection(collection, ctx3, options) {
      const flow = ctx3.inFlow ?? collection.flow;
      const stringify2 = flow ? stringifyFlowCollection : stringifyBlockCollection;
      return stringify2(collection, ctx3, options);
    }
    function stringifyBlockCollection({ comment, items }, ctx3, { blockItemPrefix, flowChars, itemIndent, onChompKeep, onComment }) {
      const { indent, options: { commentString } } = ctx3;
      const itemCtx = Object.assign({}, ctx3, { indent: itemIndent, type: null });
      let chompKeep = false;
      const lines = [];
      for (let i = 0; i < items.length; ++i) {
        const item = items[i];
        let comment2 = null;
        if (identity.isNode(item)) {
          if (!chompKeep && item.spaceBefore)
            lines.push("");
          addCommentBefore(ctx3, lines, item.commentBefore, chompKeep);
          if (item.comment)
            comment2 = item.comment;
        } else if (identity.isPair(item)) {
          const ik = identity.isNode(item.key) ? item.key : null;
          if (ik) {
            if (!chompKeep && ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx3, lines, ik.commentBefore, chompKeep);
          }
        }
        chompKeep = false;
        let str3 = stringify.stringify(item, itemCtx, () => comment2 = null, () => chompKeep = true);
        if (comment2)
          str3 += stringifyComment.lineComment(str3, itemIndent, commentString(comment2));
        if (chompKeep && comment2)
          chompKeep = false;
        lines.push(blockItemPrefix + str3);
      }
      let str2;
      if (lines.length === 0) {
        str2 = flowChars.start + flowChars.end;
      } else {
        str2 = lines[0];
        for (let i = 1; i < lines.length; ++i) {
          const line = lines[i];
          str2 += line ? `
${indent}${line}` : "\n";
        }
      }
      if (comment) {
        str2 += "\n" + stringifyComment.indentComment(commentString(comment), indent);
        if (onComment)
          onComment();
      } else if (chompKeep && onChompKeep)
        onChompKeep();
      return str2;
    }
    function stringifyFlowCollection({ items }, ctx3, { flowChars, itemIndent }) {
      const { indent, indentStep, flowCollectionPadding: fcPadding, options: { commentString } } = ctx3;
      itemIndent += indentStep;
      const itemCtx = Object.assign({}, ctx3, {
        indent: itemIndent,
        inFlow: true,
        type: null
      });
      let reqNewline = false;
      let linesAtValue = 0;
      const lines = [];
      for (let i = 0; i < items.length; ++i) {
        const item = items[i];
        let comment = null;
        if (identity.isNode(item)) {
          if (item.spaceBefore)
            lines.push("");
          addCommentBefore(ctx3, lines, item.commentBefore, false);
          if (item.comment)
            comment = item.comment;
        } else if (identity.isPair(item)) {
          const ik = identity.isNode(item.key) ? item.key : null;
          if (ik) {
            if (ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx3, lines, ik.commentBefore, false);
            if (ik.comment)
              reqNewline = true;
          }
          const iv = identity.isNode(item.value) ? item.value : null;
          if (iv) {
            if (iv.comment)
              comment = iv.comment;
            if (iv.commentBefore)
              reqNewline = true;
          } else if (item.value == null && ik?.comment) {
            comment = ik.comment;
          }
        }
        if (comment)
          reqNewline = true;
        let str2 = stringify.stringify(item, itemCtx, () => comment = null);
        reqNewline || (reqNewline = lines.length > linesAtValue || str2.includes("\n"));
        if (i < items.length - 1) {
          str2 += ",";
        } else if (ctx3.options.trailingComma) {
          if (ctx3.options.lineWidth > 0) {
            reqNewline || (reqNewline = lines.reduce((sum, line) => sum + line.length + 2, 2) + (str2.length + 2) > ctx3.options.lineWidth);
          }
          if (reqNewline) {
            str2 += ",";
          }
        }
        if (comment)
          str2 += stringifyComment.lineComment(str2, itemIndent, commentString(comment));
        lines.push(str2);
        linesAtValue = lines.length;
      }
      const { start, end } = flowChars;
      if (lines.length === 0) {
        return start + end;
      } else {
        if (!reqNewline) {
          const len = lines.reduce((sum, line) => sum + line.length + 2, 2);
          reqNewline = ctx3.options.lineWidth > 0 && len > ctx3.options.lineWidth;
        }
        if (reqNewline) {
          let str2 = start;
          for (const line of lines)
            str2 += line ? `
${indentStep}${indent}${line}` : "\n";
          return `${str2}
${indent}${end}`;
        } else {
          return `${start}${fcPadding}${lines.join(" ")}${fcPadding}${end}`;
        }
      }
    }
    function addCommentBefore({ indent, options: { commentString } }, lines, comment, chompKeep) {
      if (comment && chompKeep)
        comment = comment.replace(/^\n+/, "");
      if (comment) {
        const ic = stringifyComment.indentComment(commentString(comment), indent);
        lines.push(ic.trimStart());
      }
    }
    exports.stringifyCollection = stringifyCollection;
  }
});

// node_modules/yaml/dist/nodes/YAMLMap.js
var require_YAMLMap = __commonJS({
  "node_modules/yaml/dist/nodes/YAMLMap.js"(exports) {
    "use strict";
    var stringifyCollection = require_stringifyCollection();
    var addPairToJSMap = require_addPairToJSMap();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    function findPair(items, key) {
      const k = identity.isScalar(key) ? key.value : key;
      for (const it of items) {
        if (identity.isPair(it)) {
          if (it.key === key || it.key === k)
            return it;
          if (identity.isScalar(it.key) && it.key.value === k)
            return it;
        }
      }
      return void 0;
    }
    var YAMLMap = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:map";
      }
      constructor(schema) {
        super(identity.MAP, schema);
        this.items = [];
      }
      /**
       * A generic collection parsing method that can be extended
       * to other node classes that inherit from YAMLMap
       */
      static from(schema, obj, ctx3) {
        const { keepUndefined, replacer } = ctx3;
        const map = new this(schema);
        const add = (key, value) => {
          if (typeof replacer === "function")
            value = replacer.call(obj, key, value);
          else if (Array.isArray(replacer) && !replacer.includes(key))
            return;
          if (value !== void 0 || keepUndefined)
            map.items.push(Pair.createPair(key, value, ctx3));
        };
        if (obj instanceof Map) {
          for (const [key, value] of obj)
            add(key, value);
        } else if (obj && typeof obj === "object") {
          for (const key of Object.keys(obj))
            add(key, obj[key]);
        }
        if (typeof schema.sortMapEntries === "function") {
          map.items.sort(schema.sortMapEntries);
        }
        return map;
      }
      /**
       * Adds a value to the collection.
       *
       * @param overwrite - If not set `true`, using a key that is already in the
       *   collection will throw. Otherwise, overwrites the previous value.
       */
      add(pair, overwrite) {
        let _pair;
        if (identity.isPair(pair))
          _pair = pair;
        else if (!pair || typeof pair !== "object" || !("key" in pair)) {
          _pair = new Pair.Pair(pair, pair?.value);
        } else
          _pair = new Pair.Pair(pair.key, pair.value);
        const prev = findPair(this.items, _pair.key);
        const sortEntries = this.schema?.sortMapEntries;
        if (prev) {
          if (!overwrite)
            throw new Error(`Key ${_pair.key} already set`);
          if (identity.isScalar(prev.value) && Scalar.isScalarValue(_pair.value))
            prev.value.value = _pair.value;
          else
            prev.value = _pair.value;
        } else if (sortEntries) {
          const i = this.items.findIndex((item) => sortEntries(_pair, item) < 0);
          if (i === -1)
            this.items.push(_pair);
          else
            this.items.splice(i, 0, _pair);
        } else {
          this.items.push(_pair);
        }
      }
      delete(key) {
        const it = findPair(this.items, key);
        if (!it)
          return false;
        const del = this.items.splice(this.items.indexOf(it), 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const it = findPair(this.items, key);
        const node = it?.value;
        return (!keepScalar && identity.isScalar(node) ? node.value : node) ?? void 0;
      }
      has(key) {
        return !!findPair(this.items, key);
      }
      set(key, value) {
        this.add(new Pair.Pair(key, value), true);
      }
      /**
       * @param ctx - Conversion context, originally set in Document#toJS()
       * @param {Class} Type - If set, forces the returned collection type
       * @returns Instance of Type, Map, or Object
       */
      toJSON(_, ctx3, Type) {
        const map = Type ? new Type() : ctx3?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        if (ctx3?.onCreate)
          ctx3.onCreate(map);
        for (const item of this.items)
          addPairToJSMap.addPairToJSMap(ctx3, map, item);
        return map;
      }
      toString(ctx3, onComment, onChompKeep) {
        if (!ctx3)
          return JSON.stringify(this);
        for (const item of this.items) {
          if (!identity.isPair(item))
            throw new Error(`Map items must all be pairs; found ${JSON.stringify(item)} instead`);
        }
        if (!ctx3.allNullValues && this.hasAllNullValues(false))
          ctx3 = Object.assign({}, ctx3, { allNullValues: true });
        return stringifyCollection.stringifyCollection(this, ctx3, {
          blockItemPrefix: "",
          flowChars: { start: "{", end: "}" },
          itemIndent: ctx3.indent || "",
          onChompKeep,
          onComment
        });
      }
    };
    exports.YAMLMap = YAMLMap;
    exports.findPair = findPair;
  }
});

// node_modules/yaml/dist/schema/common/map.js
var require_map = __commonJS({
  "node_modules/yaml/dist/schema/common/map.js"(exports) {
    "use strict";
    var identity = require_identity();
    var YAMLMap = require_YAMLMap();
    var map = {
      collection: "map",
      default: true,
      nodeClass: YAMLMap.YAMLMap,
      tag: "tag:yaml.org,2002:map",
      resolve(map2, onError) {
        if (!identity.isMap(map2))
          onError("Expected a mapping for this tag");
        return map2;
      },
      createNode: (schema, obj, ctx3) => YAMLMap.YAMLMap.from(schema, obj, ctx3)
    };
    exports.map = map;
  }
});

// node_modules/yaml/dist/nodes/YAMLSeq.js
var require_YAMLSeq = __commonJS({
  "node_modules/yaml/dist/nodes/YAMLSeq.js"(exports) {
    "use strict";
    var createNode2 = require_createNode();
    var stringifyCollection = require_stringifyCollection();
    var Collection = require_Collection();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var toJS = require_toJS();
    var YAMLSeq = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:seq";
      }
      constructor(schema) {
        super(identity.SEQ, schema);
        this.items = [];
      }
      add(value) {
        this.items.push(value);
      }
      /**
       * Removes a value from the collection.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       *
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return false;
        const del = this.items.splice(idx, 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return void 0;
        const it = this.items[idx];
        return !keepScalar && identity.isScalar(it) ? it.value : it;
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       */
      has(key) {
        const idx = asItemIndex(key);
        return typeof idx === "number" && idx < this.items.length;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       *
       * If `key` does not contain a representation of an integer, this will throw.
       * It may be wrapped in a `Scalar`.
       */
      set(key, value) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          throw new Error(`Expected a valid index, not ${key}.`);
        const prev = this.items[idx];
        if (identity.isScalar(prev) && Scalar.isScalarValue(value))
          prev.value = value;
        else
          this.items[idx] = value;
      }
      toJSON(_, ctx3) {
        const seq = [];
        if (ctx3?.onCreate)
          ctx3.onCreate(seq);
        let i = 0;
        for (const item of this.items)
          seq.push(toJS.toJS(item, String(i++), ctx3));
        return seq;
      }
      toString(ctx3, onComment, onChompKeep) {
        if (!ctx3)
          return JSON.stringify(this);
        return stringifyCollection.stringifyCollection(this, ctx3, {
          blockItemPrefix: "- ",
          flowChars: { start: "[", end: "]" },
          itemIndent: (ctx3.indent || "") + "  ",
          onChompKeep,
          onComment
        });
      }
      static from(schema, obj, ctx3) {
        const { replacer } = ctx3;
        const seq = new this(schema);
        if (obj && Symbol.iterator in Object(obj)) {
          let i = 0;
          for (let it of obj) {
            if (typeof replacer === "function") {
              const key = obj instanceof Set ? it : String(i++);
              it = replacer.call(obj, key, it);
            }
            seq.items.push(createNode2.createNode(it, void 0, ctx3));
          }
        }
        return seq;
      }
    };
    function asItemIndex(key) {
      let idx = identity.isScalar(key) ? key.value : key;
      if (idx && typeof idx === "string")
        idx = Number(idx);
      return typeof idx === "number" && Number.isInteger(idx) && idx >= 0 ? idx : null;
    }
    exports.YAMLSeq = YAMLSeq;
  }
});

// node_modules/yaml/dist/schema/common/seq.js
var require_seq = __commonJS({
  "node_modules/yaml/dist/schema/common/seq.js"(exports) {
    "use strict";
    var identity = require_identity();
    var YAMLSeq = require_YAMLSeq();
    var seq = {
      collection: "seq",
      default: true,
      nodeClass: YAMLSeq.YAMLSeq,
      tag: "tag:yaml.org,2002:seq",
      resolve(seq2, onError) {
        if (!identity.isSeq(seq2))
          onError("Expected a sequence for this tag");
        return seq2;
      },
      createNode: (schema, obj, ctx3) => YAMLSeq.YAMLSeq.from(schema, obj, ctx3)
    };
    exports.seq = seq;
  }
});

// node_modules/yaml/dist/schema/common/string.js
var require_string = __commonJS({
  "node_modules/yaml/dist/schema/common/string.js"(exports) {
    "use strict";
    var stringifyString = require_stringifyString();
    var string = {
      identify: (value) => typeof value === "string",
      default: true,
      tag: "tag:yaml.org,2002:str",
      resolve: (str2) => str2,
      stringify(item, ctx3, onComment, onChompKeep) {
        ctx3 = Object.assign({ actualString: true }, ctx3);
        return stringifyString.stringifyString(item, ctx3, onComment, onChompKeep);
      }
    };
    exports.string = string;
  }
});

// node_modules/yaml/dist/schema/common/null.js
var require_null = __commonJS({
  "node_modules/yaml/dist/schema/common/null.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var nullTag = {
      identify: (value) => value == null,
      createNode: () => new Scalar.Scalar(null),
      default: true,
      tag: "tag:yaml.org,2002:null",
      test: /^(?:~|[Nn]ull|NULL)?$/,
      resolve: () => new Scalar.Scalar(null),
      stringify: ({ source }, ctx3) => typeof source === "string" && nullTag.test.test(source) ? source : ctx3.options.nullStr
    };
    exports.nullTag = nullTag;
  }
});

// node_modules/yaml/dist/schema/core/bool.js
var require_bool = __commonJS({
  "node_modules/yaml/dist/schema/core/bool.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var boolTag = {
      identify: (value) => typeof value === "boolean",
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,
      resolve: (str2) => new Scalar.Scalar(str2[0] === "t" || str2[0] === "T"),
      stringify({ source, value }, ctx3) {
        if (source && boolTag.test.test(source)) {
          const sv = source[0] === "t" || source[0] === "T";
          if (value === sv)
            return source;
        }
        return value ? ctx3.options.trueStr : ctx3.options.falseStr;
      }
    };
    exports.boolTag = boolTag;
  }
});

// node_modules/yaml/dist/stringify/stringifyNumber.js
var require_stringifyNumber = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyNumber.js"(exports) {
    "use strict";
    function stringifyNumber({ format, minFractionDigits, tag, value }) {
      if (typeof value === "bigint")
        return String(value);
      const num = typeof value === "number" ? value : Number(value);
      if (!isFinite(num))
        return isNaN(num) ? ".nan" : num < 0 ? "-.inf" : ".inf";
      let n = Object.is(value, -0) ? "-0" : JSON.stringify(value);
      if (!format && minFractionDigits && (!tag || tag === "tag:yaml.org,2002:float") && /^-?\d/.test(n) && !n.includes("e")) {
        let i = n.indexOf(".");
        if (i < 0) {
          i = n.length;
          n += ".";
        }
        let d = minFractionDigits - (n.length - i - 1);
        while (d-- > 0)
          n += "0";
      }
      return n;
    }
    exports.stringifyNumber = stringifyNumber;
  }
});

// node_modules/yaml/dist/schema/core/float.js
var require_float = __commonJS({
  "node_modules/yaml/dist/schema/core/float.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str2) => str2.slice(-3).toLowerCase() === "nan" ? NaN : str2[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,
      resolve: (str2) => parseFloat(str2),
      stringify(node) {
        const num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,
      resolve(str2) {
        const node = new Scalar.Scalar(parseFloat(str2));
        const dot = str2.indexOf(".");
        if (dot !== -1 && str2[str2.length - 1] === "0")
          node.minFractionDigits = str2.length - dot - 1;
        return node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports.float = float;
    exports.floatExp = floatExp;
    exports.floatNaN = floatNaN;
  }
});

// node_modules/yaml/dist/schema/core/int.js
var require_int = __commonJS({
  "node_modules/yaml/dist/schema/core/int.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    var intResolve = (str2, offset, radix, { intAsBigInt }) => intAsBigInt ? BigInt(str2) : parseInt(str2.substring(offset), radix);
    function intStringify(node, radix, prefix) {
      const { value } = node;
      if (intIdentify(value) && value >= 0)
        return prefix + value.toString(radix);
      return stringifyNumber.stringifyNumber(node);
    }
    var intOct = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^0o[0-7]+$/,
      resolve: (str2, _onError, opt2) => intResolve(str2, 2, 8, opt2),
      stringify: (node) => intStringify(node, 8, "0o")
    };
    var int = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9]+$/,
      resolve: (str2, _onError, opt2) => intResolve(str2, 0, 10, opt2),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^0x[0-9a-fA-F]+$/,
      resolve: (str2, _onError, opt2) => intResolve(str2, 2, 16, opt2),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports.int = int;
    exports.intHex = intHex;
    exports.intOct = intOct;
  }
});

// node_modules/yaml/dist/schema/core/schema.js
var require_schema = __commonJS({
  "node_modules/yaml/dist/schema/core/schema.js"(exports) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var bool = require_bool();
    var float = require_float();
    var int = require_int();
    var schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.boolTag,
      int.intOct,
      int.int,
      int.intHex,
      float.floatNaN,
      float.floatExp,
      float.float
    ];
    exports.schema = schema;
  }
});

// node_modules/yaml/dist/schema/json/schema.js
var require_schema2 = __commonJS({
  "node_modules/yaml/dist/schema/json/schema.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var map = require_map();
    var seq = require_seq();
    function intIdentify(value) {
      return typeof value === "bigint" || Number.isInteger(value);
    }
    var stringifyJSON = ({ value }) => JSON.stringify(value);
    var jsonScalars = [
      {
        identify: (value) => typeof value === "string",
        default: true,
        tag: "tag:yaml.org,2002:str",
        resolve: (str2) => str2,
        stringify: stringifyJSON
      },
      {
        identify: (value) => value == null,
        createNode: () => new Scalar.Scalar(null),
        default: true,
        tag: "tag:yaml.org,2002:null",
        test: /^null$/,
        resolve: () => null,
        stringify: stringifyJSON
      },
      {
        identify: (value) => typeof value === "boolean",
        default: true,
        tag: "tag:yaml.org,2002:bool",
        test: /^true$|^false$/,
        resolve: (str2) => str2 === "true",
        stringify: stringifyJSON
      },
      {
        identify: intIdentify,
        default: true,
        tag: "tag:yaml.org,2002:int",
        test: /^-?(?:0|[1-9][0-9]*)$/,
        resolve: (str2, _onError, { intAsBigInt }) => intAsBigInt ? BigInt(str2) : parseInt(str2, 10),
        stringify: ({ value }) => intIdentify(value) ? value.toString() : JSON.stringify(value)
      },
      {
        identify: (value) => typeof value === "number",
        default: true,
        tag: "tag:yaml.org,2002:float",
        test: /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,
        resolve: (str2) => parseFloat(str2),
        stringify: stringifyJSON
      }
    ];
    var jsonError = {
      default: true,
      tag: "",
      test: /^/,
      resolve(str2, onError) {
        onError(`Unresolved plain scalar ${JSON.stringify(str2)}`);
        return str2;
      }
    };
    var schema = [map.map, seq.seq].concat(jsonScalars, jsonError);
    exports.schema = schema;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/binary.js
var require_binary = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/binary.js"(exports) {
    "use strict";
    var node_buffer = __require("buffer");
    var Scalar = require_Scalar();
    var stringifyString = require_stringifyString();
    var binary = {
      identify: (value) => value instanceof Uint8Array,
      // Buffer inherits from Uint8Array
      default: false,
      tag: "tag:yaml.org,2002:binary",
      /**
       * Returns a Buffer in node and an Uint8Array in browsers
       *
       * To use the resulting buffer as an image, you'll want to do something like:
       *
       *   const blob = new Blob([buffer], { type: 'image/jpeg' })
       *   document.querySelector('#photo').src = URL.createObjectURL(blob)
       */
      resolve(src, onError) {
        if (typeof node_buffer.Buffer === "function") {
          return node_buffer.Buffer.from(src, "base64");
        } else if (typeof atob === "function") {
          const str2 = atob(src.replace(/[\n\r]/g, ""));
          const buffer = new Uint8Array(str2.length);
          for (let i = 0; i < str2.length; ++i)
            buffer[i] = str2.charCodeAt(i);
          return buffer;
        } else {
          onError("This environment does not support reading binary tags; either Buffer or atob is required");
          return src;
        }
      },
      stringify({ comment, type, value }, ctx3, onComment, onChompKeep) {
        if (!value)
          return "";
        const buf = value;
        let str2;
        if (typeof node_buffer.Buffer === "function") {
          str2 = buf instanceof node_buffer.Buffer ? buf.toString("base64") : node_buffer.Buffer.from(buf.buffer).toString("base64");
        } else if (typeof btoa === "function") {
          let s = "";
          for (let i = 0; i < buf.length; ++i)
            s += String.fromCharCode(buf[i]);
          str2 = btoa(s);
        } else {
          throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");
        }
        type ?? (type = Scalar.Scalar.BLOCK_LITERAL);
        if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
          const lineWidth = Math.max(ctx3.options.lineWidth - ctx3.indent.length, ctx3.options.minContentWidth);
          const n = Math.ceil(str2.length / lineWidth);
          const lines = new Array(n);
          for (let i = 0, o = 0; i < n; ++i, o += lineWidth) {
            lines[i] = str2.substr(o, lineWidth);
          }
          str2 = lines.join(type === Scalar.Scalar.BLOCK_LITERAL ? "\n" : " ");
        }
        return stringifyString.stringifyString({ comment, type, value: str2 }, ctx3, onComment, onChompKeep);
      }
    };
    exports.binary = binary;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/pairs.js
var require_pairs = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/pairs.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLSeq = require_YAMLSeq();
    function resolvePairs(seq, onError) {
      if (identity.isSeq(seq)) {
        for (let i = 0; i < seq.items.length; ++i) {
          let item = seq.items[i];
          if (identity.isPair(item))
            continue;
          else if (identity.isMap(item)) {
            if (item.items.length > 1)
              onError("Each pair must have its own sequence indicator");
            const pair = item.items[0] || new Pair.Pair(new Scalar.Scalar(null));
            if (item.commentBefore)
              pair.key.commentBefore = pair.key.commentBefore ? `${item.commentBefore}
${pair.key.commentBefore}` : item.commentBefore;
            if (item.comment) {
              const cn = pair.value ?? pair.key;
              cn.comment = cn.comment ? `${item.comment}
${cn.comment}` : item.comment;
            }
            item = pair;
          }
          seq.items[i] = identity.isPair(item) ? item : new Pair.Pair(item);
        }
      } else
        onError("Expected a sequence for this tag");
      return seq;
    }
    function createPairs(schema, iterable, ctx3) {
      const { replacer } = ctx3;
      const pairs2 = new YAMLSeq.YAMLSeq(schema);
      pairs2.tag = "tag:yaml.org,2002:pairs";
      let i = 0;
      if (iterable && Symbol.iterator in Object(iterable))
        for (let it of iterable) {
          if (typeof replacer === "function")
            it = replacer.call(iterable, String(i++), it);
          let key, value;
          if (Array.isArray(it)) {
            if (it.length === 2) {
              key = it[0];
              value = it[1];
            } else
              throw new TypeError(`Expected [key, value] tuple: ${it}`);
          } else if (it && it instanceof Object) {
            const keys = Object.keys(it);
            if (keys.length === 1) {
              key = keys[0];
              value = it[key];
            } else {
              throw new TypeError(`Expected tuple with one key, not ${keys.length} keys`);
            }
          } else {
            key = it;
          }
          pairs2.items.push(Pair.createPair(key, value, ctx3));
        }
      return pairs2;
    }
    var pairs = {
      collection: "seq",
      default: false,
      tag: "tag:yaml.org,2002:pairs",
      resolve: resolvePairs,
      createNode: createPairs
    };
    exports.createPairs = createPairs;
    exports.pairs = pairs;
    exports.resolvePairs = resolvePairs;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/omap.js
var require_omap = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/omap.js"(exports) {
    "use strict";
    var identity = require_identity();
    var toJS = require_toJS();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var pairs = require_pairs();
    var YAMLOMap = class _YAMLOMap extends YAMLSeq.YAMLSeq {
      constructor() {
        super();
        this.add = YAMLMap.YAMLMap.prototype.add.bind(this);
        this.delete = YAMLMap.YAMLMap.prototype.delete.bind(this);
        this.get = YAMLMap.YAMLMap.prototype.get.bind(this);
        this.has = YAMLMap.YAMLMap.prototype.has.bind(this);
        this.set = YAMLMap.YAMLMap.prototype.set.bind(this);
        this.tag = _YAMLOMap.tag;
      }
      /**
       * If `ctx` is given, the return type is actually `Map<unknown, unknown>`,
       * but TypeScript won't allow widening the signature of a child method.
       */
      toJSON(_, ctx3) {
        if (!ctx3)
          return super.toJSON(_);
        const map = /* @__PURE__ */ new Map();
        if (ctx3?.onCreate)
          ctx3.onCreate(map);
        for (const pair of this.items) {
          let key, value;
          if (identity.isPair(pair)) {
            key = toJS.toJS(pair.key, "", ctx3);
            value = toJS.toJS(pair.value, key, ctx3);
          } else {
            key = toJS.toJS(pair, "", ctx3);
          }
          if (map.has(key))
            throw new Error("Ordered maps must not include duplicate keys");
          map.set(key, value);
        }
        return map;
      }
      static from(schema, iterable, ctx3) {
        const pairs$1 = pairs.createPairs(schema, iterable, ctx3);
        const omap2 = new this();
        omap2.items = pairs$1.items;
        return omap2;
      }
    };
    YAMLOMap.tag = "tag:yaml.org,2002:omap";
    var omap = {
      collection: "seq",
      identify: (value) => value instanceof Map,
      nodeClass: YAMLOMap,
      default: false,
      tag: "tag:yaml.org,2002:omap",
      resolve(seq, onError) {
        const pairs$1 = pairs.resolvePairs(seq, onError);
        const seenKeys = [];
        for (const { key } of pairs$1.items) {
          if (identity.isScalar(key)) {
            if (seenKeys.includes(key.value)) {
              onError(`Ordered maps must not include duplicate keys: ${key.value}`);
            } else {
              seenKeys.push(key.value);
            }
          }
        }
        return Object.assign(new YAMLOMap(), pairs$1);
      },
      createNode: (schema, iterable, ctx3) => YAMLOMap.from(schema, iterable, ctx3)
    };
    exports.YAMLOMap = YAMLOMap;
    exports.omap = omap;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/bool.js
var require_bool2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/bool.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    function boolStringify({ value, source }, ctx3) {
      const boolObj = value ? trueTag : falseTag;
      if (source && boolObj.test.test(source))
        return source;
      return value ? ctx3.options.trueStr : ctx3.options.falseStr;
    }
    var trueTag = {
      identify: (value) => value === true,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,
      resolve: () => new Scalar.Scalar(true),
      stringify: boolStringify
    };
    var falseTag = {
      identify: (value) => value === false,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,
      resolve: () => new Scalar.Scalar(false),
      stringify: boolStringify
    };
    exports.falseTag = falseTag;
    exports.trueTag = trueTag;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/float.js
var require_float2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/float.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str2) => str2.slice(-3).toLowerCase() === "nan" ? NaN : str2[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,
      resolve: (str2) => parseFloat(str2.replace(/_/g, "")),
      stringify(node) {
        const num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,
      resolve(str2) {
        const node = new Scalar.Scalar(parseFloat(str2.replace(/_/g, "")));
        const dot = str2.indexOf(".");
        if (dot !== -1) {
          const f = str2.substring(dot + 1).replace(/_/g, "");
          if (f[f.length - 1] === "0")
            node.minFractionDigits = f.length;
        }
        return node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports.float = float;
    exports.floatExp = floatExp;
    exports.floatNaN = floatNaN;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/int.js
var require_int2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/int.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    function intResolve(str2, offset, radix, { intAsBigInt }) {
      const sign = str2[0];
      if (sign === "-" || sign === "+")
        offset += 1;
      str2 = str2.substring(offset).replace(/_/g, "");
      if (intAsBigInt) {
        switch (radix) {
          case 2:
            str2 = `0b${str2}`;
            break;
          case 8:
            str2 = `0o${str2}`;
            break;
          case 16:
            str2 = `0x${str2}`;
            break;
        }
        const n2 = BigInt(str2);
        return sign === "-" ? BigInt(-1) * n2 : n2;
      }
      const n = parseInt(str2, radix);
      return sign === "-" ? -1 * n : n;
    }
    function intStringify(node, radix, prefix) {
      const { value } = node;
      if (intIdentify(value)) {
        const str2 = value.toString(radix);
        return value < 0 ? "-" + prefix + str2.substr(1) : prefix + str2;
      }
      return stringifyNumber.stringifyNumber(node);
    }
    var intBin = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "BIN",
      test: /^[-+]?0b[0-1_]+$/,
      resolve: (str2, _onError, opt2) => intResolve(str2, 2, 2, opt2),
      stringify: (node) => intStringify(node, 2, "0b")
    };
    var intOct = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^[-+]?0[0-7_]+$/,
      resolve: (str2, _onError, opt2) => intResolve(str2, 1, 8, opt2),
      stringify: (node) => intStringify(node, 8, "0")
    };
    var int = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9][0-9_]*$/,
      resolve: (str2, _onError, opt2) => intResolve(str2, 0, 10, opt2),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^[-+]?0x[0-9a-fA-F_]+$/,
      resolve: (str2, _onError, opt2) => intResolve(str2, 2, 16, opt2),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports.int = int;
    exports.intBin = intBin;
    exports.intHex = intHex;
    exports.intOct = intOct;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/set.js
var require_set = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/set.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSet = class _YAMLSet extends YAMLMap.YAMLMap {
      constructor(schema) {
        super(schema);
        this.tag = _YAMLSet.tag;
      }
      add(key) {
        let pair;
        if (identity.isPair(key))
          pair = key;
        else if (key && typeof key === "object" && "key" in key && "value" in key && key.value === null)
          pair = new Pair.Pair(key.key, null);
        else
          pair = new Pair.Pair(key, null);
        const prev = YAMLMap.findPair(this.items, pair.key);
        if (!prev)
          this.items.push(pair);
      }
      /**
       * If `keepPair` is `true`, returns the Pair matching `key`.
       * Otherwise, returns the value of that Pair's key.
       */
      get(key, keepPair) {
        const pair = YAMLMap.findPair(this.items, key);
        return !keepPair && identity.isPair(pair) ? identity.isScalar(pair.key) ? pair.key.value : pair.key : pair;
      }
      set(key, value) {
        if (typeof value !== "boolean")
          throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof value}`);
        const prev = YAMLMap.findPair(this.items, key);
        if (prev && !value) {
          this.items.splice(this.items.indexOf(prev), 1);
        } else if (!prev && value) {
          this.items.push(new Pair.Pair(key));
        }
      }
      toJSON(_, ctx3) {
        return super.toJSON(_, ctx3, Set);
      }
      toString(ctx3, onComment, onChompKeep) {
        if (!ctx3)
          return JSON.stringify(this);
        if (this.hasAllNullValues(true))
          return super.toString(Object.assign({}, ctx3, { allNullValues: true }), onComment, onChompKeep);
        else
          throw new Error("Set items must all have null values");
      }
      static from(schema, iterable, ctx3) {
        const { replacer } = ctx3;
        const set2 = new this(schema);
        if (iterable && Symbol.iterator in Object(iterable))
          for (let value of iterable) {
            if (typeof replacer === "function")
              value = replacer.call(iterable, value, value);
            set2.items.push(Pair.createPair(value, null, ctx3));
          }
        return set2;
      }
    };
    YAMLSet.tag = "tag:yaml.org,2002:set";
    var set = {
      collection: "map",
      identify: (value) => value instanceof Set,
      nodeClass: YAMLSet,
      default: false,
      tag: "tag:yaml.org,2002:set",
      createNode: (schema, iterable, ctx3) => YAMLSet.from(schema, iterable, ctx3),
      resolve(map, onError) {
        if (identity.isMap(map)) {
          if (map.hasAllNullValues(true))
            return Object.assign(new YAMLSet(), map);
          else
            onError("Set items must all have null values");
        } else
          onError("Expected a mapping for this tag");
        return map;
      }
    };
    exports.YAMLSet = YAMLSet;
    exports.set = set;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/timestamp.js
var require_timestamp = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/timestamp.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    function parseSexagesimal(str2, asBigInt) {
      const sign = str2[0];
      const parts = sign === "-" || sign === "+" ? str2.substring(1) : str2;
      const num = (n) => asBigInt ? BigInt(n) : Number(n);
      const res = parts.replace(/_/g, "").split(":").reduce((res2, p) => res2 * num(60) + num(p), num(0));
      return sign === "-" ? num(-1) * res : res;
    }
    function stringifySexagesimal(node) {
      let { value } = node;
      let num = (n) => n;
      if (typeof value === "bigint")
        num = (n) => BigInt(n);
      else if (isNaN(value) || !isFinite(value))
        return stringifyNumber.stringifyNumber(node);
      let sign = "";
      if (value < 0) {
        sign = "-";
        value *= num(-1);
      }
      const _60 = num(60);
      const parts = [value % _60];
      if (value < 60) {
        parts.unshift(0);
      } else {
        value = (value - parts[0]) / _60;
        parts.unshift(value % _60);
        if (value >= 60) {
          value = (value - parts[0]) / _60;
          parts.unshift(value);
        }
      }
      return sign + parts.map((n) => String(n).padStart(2, "0")).join(":").replace(/000000\d*$/, "");
    }
    var intTime = {
      identify: (value) => typeof value === "bigint" || Number.isInteger(value),
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,
      resolve: (str2, _onError, { intAsBigInt }) => parseSexagesimal(str2, intAsBigInt),
      stringify: stringifySexagesimal
    };
    var floatTime = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,
      resolve: (str2) => parseSexagesimal(str2, false),
      stringify: stringifySexagesimal
    };
    var timestamp = {
      identify: (value) => value instanceof Date,
      default: true,
      tag: "tag:yaml.org,2002:timestamp",
      // If the time zone is omitted, the timestamp is assumed to be specified in UTC. The time part
      // may be omitted altogether, resulting in a date format. In such a case, the time part is
      // assumed to be 00:00:00Z (start of day, UTC).
      test: RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),
      resolve(str2) {
        const match = str2.match(timestamp.test);
        if (!match)
          throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");
        const [, year, month, day, hour, minute, second] = match.map(Number);
        const millisec = match[7] ? Number((match[7] + "00").substr(1, 3)) : 0;
        let date = Date.UTC(year, month - 1, day, hour || 0, minute || 0, second || 0, millisec);
        const tz = match[8];
        if (tz && tz !== "Z") {
          let d = parseSexagesimal(tz, false);
          if (Math.abs(d) < 30)
            d *= 60;
          date -= 6e4 * d;
        }
        return new Date(date);
      },
      stringify: ({ value }) => value?.toISOString().replace(/(T00:00:00)?\.000Z$/, "") ?? ""
    };
    exports.floatTime = floatTime;
    exports.intTime = intTime;
    exports.timestamp = timestamp;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/schema.js
var require_schema3 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/schema.js"(exports) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var binary = require_binary();
    var bool = require_bool2();
    var float = require_float2();
    var int = require_int2();
    var merge = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var set = require_set();
    var timestamp = require_timestamp();
    var schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.trueTag,
      bool.falseTag,
      int.intBin,
      int.intOct,
      int.int,
      int.intHex,
      float.floatNaN,
      float.floatExp,
      float.float,
      binary.binary,
      merge.merge,
      omap.omap,
      pairs.pairs,
      set.set,
      timestamp.intTime,
      timestamp.floatTime,
      timestamp.timestamp
    ];
    exports.schema = schema;
  }
});

// node_modules/yaml/dist/schema/tags.js
var require_tags = __commonJS({
  "node_modules/yaml/dist/schema/tags.js"(exports) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var bool = require_bool();
    var float = require_float();
    var int = require_int();
    var schema = require_schema();
    var schema$1 = require_schema2();
    var binary = require_binary();
    var merge = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var schema$2 = require_schema3();
    var set = require_set();
    var timestamp = require_timestamp();
    var schemas = /* @__PURE__ */ new Map([
      ["core", schema.schema],
      ["failsafe", [map.map, seq.seq, string.string]],
      ["json", schema$1.schema],
      ["yaml11", schema$2.schema],
      ["yaml-1.1", schema$2.schema]
    ]);
    var tagsByName = {
      binary: binary.binary,
      bool: bool.boolTag,
      float: float.float,
      floatExp: float.floatExp,
      floatNaN: float.floatNaN,
      floatTime: timestamp.floatTime,
      int: int.int,
      intHex: int.intHex,
      intOct: int.intOct,
      intTime: timestamp.intTime,
      map: map.map,
      merge: merge.merge,
      null: _null.nullTag,
      omap: omap.omap,
      pairs: pairs.pairs,
      seq: seq.seq,
      set: set.set,
      timestamp: timestamp.timestamp
    };
    var coreKnownTags = {
      "tag:yaml.org,2002:binary": binary.binary,
      "tag:yaml.org,2002:merge": merge.merge,
      "tag:yaml.org,2002:omap": omap.omap,
      "tag:yaml.org,2002:pairs": pairs.pairs,
      "tag:yaml.org,2002:set": set.set,
      "tag:yaml.org,2002:timestamp": timestamp.timestamp
    };
    function getTags(customTags, schemaName, addMergeTag) {
      const schemaTags = schemas.get(schemaName);
      if (schemaTags && !customTags) {
        return addMergeTag && !schemaTags.includes(merge.merge) ? schemaTags.concat(merge.merge) : schemaTags.slice();
      }
      let tags = schemaTags;
      if (!tags) {
        if (Array.isArray(customTags))
          tags = [];
        else {
          const keys = Array.from(schemas.keys()).filter((key) => key !== "yaml11").map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown schema "${schemaName}"; use one of ${keys} or define customTags array`);
        }
      }
      if (Array.isArray(customTags)) {
        for (const tag of customTags)
          tags = tags.concat(tag);
      } else if (typeof customTags === "function") {
        tags = customTags(tags.slice());
      }
      if (addMergeTag)
        tags = tags.concat(merge.merge);
      return tags.reduce((tags2, tag) => {
        const tagObj = typeof tag === "string" ? tagsByName[tag] : tag;
        if (!tagObj) {
          const tagName = JSON.stringify(tag);
          const keys = Object.keys(tagsByName).map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown custom tag ${tagName}; use one of ${keys}`);
        }
        if (!tags2.includes(tagObj))
          tags2.push(tagObj);
        return tags2;
      }, []);
    }
    exports.coreKnownTags = coreKnownTags;
    exports.getTags = getTags;
  }
});

// node_modules/yaml/dist/schema/Schema.js
var require_Schema = __commonJS({
  "node_modules/yaml/dist/schema/Schema.js"(exports) {
    "use strict";
    var identity = require_identity();
    var map = require_map();
    var seq = require_seq();
    var string = require_string();
    var tags = require_tags();
    var sortMapEntriesByKey = (a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
    var Schema = class _Schema {
      constructor({ compat, customTags, merge, resolveKnownTags, schema, sortMapEntries, toStringDefaults }) {
        this.compat = Array.isArray(compat) ? tags.getTags(compat, "compat") : compat ? tags.getTags(null, compat) : null;
        this.name = typeof schema === "string" && schema || "core";
        this.knownTags = resolveKnownTags ? tags.coreKnownTags : {};
        this.tags = tags.getTags(customTags, this.name, merge);
        this.toStringOptions = toStringDefaults ?? null;
        Object.defineProperty(this, identity.MAP, { value: map.map });
        Object.defineProperty(this, identity.SCALAR, { value: string.string });
        Object.defineProperty(this, identity.SEQ, { value: seq.seq });
        this.sortMapEntries = typeof sortMapEntries === "function" ? sortMapEntries : sortMapEntries === true ? sortMapEntriesByKey : null;
      }
      clone() {
        const copy = Object.create(_Schema.prototype, Object.getOwnPropertyDescriptors(this));
        copy.tags = this.tags.slice();
        return copy;
      }
    };
    exports.Schema = Schema;
  }
});

// node_modules/yaml/dist/stringify/stringifyDocument.js
var require_stringifyDocument = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyDocument.js"(exports) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyDocument(doc, options) {
      const lines = [];
      let hasDirectives = options.directives === true;
      if (options.directives !== false && doc.directives) {
        const dir = doc.directives.toString(doc);
        if (dir) {
          lines.push(dir);
          hasDirectives = true;
        } else if (doc.directives.docStart)
          hasDirectives = true;
      }
      if (hasDirectives)
        lines.push("---");
      const ctx3 = stringify.createStringifyContext(doc, options);
      const { commentString } = ctx3.options;
      if (doc.commentBefore) {
        if (lines.length !== 1)
          lines.unshift("");
        const cs = commentString(doc.commentBefore);
        lines.unshift(stringifyComment.indentComment(cs, ""));
      }
      let chompKeep = false;
      let contentComment = null;
      if (doc.contents) {
        if (identity.isNode(doc.contents)) {
          if (doc.contents.spaceBefore && hasDirectives)
            lines.push("");
          if (doc.contents.commentBefore) {
            const cs = commentString(doc.contents.commentBefore);
            lines.push(stringifyComment.indentComment(cs, ""));
          }
          ctx3.forceBlockIndent = !!doc.comment;
          contentComment = doc.contents.comment;
        }
        const onChompKeep = contentComment ? void 0 : () => chompKeep = true;
        let body = stringify.stringify(doc.contents, ctx3, () => contentComment = null, onChompKeep);
        if (contentComment)
          body += stringifyComment.lineComment(body, "", commentString(contentComment));
        if ((body[0] === "|" || body[0] === ">") && lines[lines.length - 1] === "---") {
          lines[lines.length - 1] = `--- ${body}`;
        } else
          lines.push(body);
      } else {
        lines.push(stringify.stringify(doc.contents, ctx3));
      }
      if (doc.directives?.docEnd) {
        if (doc.comment) {
          const cs = commentString(doc.comment);
          if (cs.includes("\n")) {
            lines.push("...");
            lines.push(stringifyComment.indentComment(cs, ""));
          } else {
            lines.push(`... ${cs}`);
          }
        } else {
          lines.push("...");
        }
      } else {
        let dc = doc.comment;
        if (dc && chompKeep)
          dc = dc.replace(/^\n+/, "");
        if (dc) {
          if ((!chompKeep || contentComment) && lines[lines.length - 1] !== "")
            lines.push("");
          lines.push(stringifyComment.indentComment(commentString(dc), ""));
        }
      }
      return lines.join("\n") + "\n";
    }
    exports.stringifyDocument = stringifyDocument;
  }
});

// node_modules/yaml/dist/doc/Document.js
var require_Document = __commonJS({
  "node_modules/yaml/dist/doc/Document.js"(exports) {
    "use strict";
    var Alias = require_Alias();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var toJS = require_toJS();
    var Schema = require_Schema();
    var stringifyDocument = require_stringifyDocument();
    var anchors = require_anchors();
    var applyReviver = require_applyReviver();
    var createNode2 = require_createNode();
    var directives = require_directives();
    var Document = class _Document {
      constructor(value, replacer, options) {
        this.commentBefore = null;
        this.comment = null;
        this.errors = [];
        this.warnings = [];
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.DOC });
        let _replacer = null;
        if (typeof replacer === "function" || Array.isArray(replacer)) {
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const opt2 = Object.assign({
          intAsBigInt: false,
          keepSourceTokens: false,
          logLevel: "warn",
          prettyErrors: true,
          strict: true,
          stringKeys: false,
          uniqueKeys: true,
          version: "1.2"
        }, options);
        this.options = opt2;
        let { version } = opt2;
        if (options?._directives) {
          this.directives = options._directives.atDocument();
          if (this.directives.yaml.explicit)
            version = this.directives.yaml.version;
        } else
          this.directives = new directives.Directives({ version });
        this.setSchema(version, options);
        this.contents = value === void 0 ? null : this.createNode(value, _replacer, options);
      }
      /**
       * Create a deep copy of this Document and its contents.
       *
       * Custom Node values that inherit from `Object` still refer to their original instances.
       */
      clone() {
        const copy = Object.create(_Document.prototype, {
          [identity.NODE_TYPE]: { value: identity.DOC }
        });
        copy.commentBefore = this.commentBefore;
        copy.comment = this.comment;
        copy.errors = this.errors.slice();
        copy.warnings = this.warnings.slice();
        copy.options = Object.assign({}, this.options);
        if (this.directives)
          copy.directives = this.directives.clone();
        copy.schema = this.schema.clone();
        copy.contents = identity.isNode(this.contents) ? this.contents.clone(copy.schema) : this.contents;
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** Adds a value to the document. */
      add(value) {
        if (assertCollection(this.contents))
          this.contents.add(value);
      }
      /** Adds a value to the document. */
      addIn(path, value) {
        if (assertCollection(this.contents))
          this.contents.addIn(path, value);
      }
      /**
       * Create a new `Alias` node, ensuring that the target `node` has the required anchor.
       *
       * If `node` already has an anchor, `name` is ignored.
       * Otherwise, the `node.anchor` value will be set to `name`,
       * or if an anchor with that name is already present in the document,
       * `name` will be used as a prefix for a new unique anchor.
       * If `name` is undefined, the generated anchor will use 'a' as a prefix.
       */
      createAlias(node, name) {
        if (!node.anchor) {
          const prev = anchors.anchorNames(this);
          node.anchor = // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          !name || prev.has(name) ? anchors.findNewAnchor(name || "a", prev) : name;
        }
        return new Alias.Alias(node.anchor);
      }
      createNode(value, replacer, options) {
        let _replacer = void 0;
        if (typeof replacer === "function") {
          value = replacer.call({ "": value }, "", value);
          _replacer = replacer;
        } else if (Array.isArray(replacer)) {
          const keyToStr = (v) => typeof v === "number" || v instanceof String || v instanceof Number;
          const asStr = replacer.filter(keyToStr).map(String);
          if (asStr.length > 0)
            replacer = replacer.concat(asStr);
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const { aliasDuplicateObjects, anchorPrefix, flow, keepUndefined, onTagObj, tag } = options ?? {};
        const { onAnchor, setAnchors, sourceObjects } = anchors.createNodeAnchors(
          this,
          // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          anchorPrefix || "a"
        );
        const ctx3 = {
          aliasDuplicateObjects: aliasDuplicateObjects ?? true,
          keepUndefined: keepUndefined ?? false,
          onAnchor,
          onTagObj,
          replacer: _replacer,
          schema: this.schema,
          sourceObjects
        };
        const node = createNode2.createNode(value, tag, ctx3);
        if (flow && identity.isCollection(node))
          node.flow = true;
        setAnchors();
        return node;
      }
      /**
       * Convert a key and a value into a `Pair` using the current schema,
       * recursively wrapping all values as `Scalar` or `Collection` nodes.
       */
      createPair(key, value, options = {}) {
        const k = this.createNode(key, null, options);
        const v = this.createNode(value, null, options);
        return new Pair.Pair(k, v);
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        return assertCollection(this.contents) ? this.contents.delete(key) : false;
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path) {
        if (Collection.isEmptyPath(path)) {
          if (this.contents == null)
            return false;
          this.contents = null;
          return true;
        }
        return assertCollection(this.contents) ? this.contents.deleteIn(path) : false;
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      get(key, keepScalar) {
        return identity.isCollection(this.contents) ? this.contents.get(key, keepScalar) : void 0;
      }
      /**
       * Returns item at `path`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path, keepScalar) {
        if (Collection.isEmptyPath(path))
          return !keepScalar && identity.isScalar(this.contents) ? this.contents.value : this.contents;
        return identity.isCollection(this.contents) ? this.contents.getIn(path, keepScalar) : void 0;
      }
      /**
       * Checks if the document includes a value with the key `key`.
       */
      has(key) {
        return identity.isCollection(this.contents) ? this.contents.has(key) : false;
      }
      /**
       * Checks if the document includes a value at `path`.
       */
      hasIn(path) {
        if (Collection.isEmptyPath(path))
          return this.contents !== void 0;
        return identity.isCollection(this.contents) ? this.contents.hasIn(path) : false;
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      set(key, value) {
        if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, [key], value);
        } else if (assertCollection(this.contents)) {
          this.contents.set(key, value);
        }
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path, value) {
        if (Collection.isEmptyPath(path)) {
          this.contents = value;
        } else if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, Array.from(path), value);
        } else if (assertCollection(this.contents)) {
          this.contents.setIn(path, value);
        }
      }
      /**
       * Change the YAML version and schema used by the document.
       * A `null` version disables support for directives, explicit tags, anchors, and aliases.
       * It also requires the `schema` option to be given as a `Schema` instance value.
       *
       * Overrides all previously set schema options.
       */
      setSchema(version, options = {}) {
        if (typeof version === "number")
          version = String(version);
        let opt2;
        switch (version) {
          case "1.1":
            if (this.directives)
              this.directives.yaml.version = "1.1";
            else
              this.directives = new directives.Directives({ version: "1.1" });
            opt2 = { resolveKnownTags: false, schema: "yaml-1.1" };
            break;
          case "1.2":
          case "next":
            if (this.directives)
              this.directives.yaml.version = version;
            else
              this.directives = new directives.Directives({ version });
            opt2 = { resolveKnownTags: true, schema: "core" };
            break;
          case null:
            if (this.directives)
              delete this.directives;
            opt2 = null;
            break;
          default: {
            const sv = JSON.stringify(version);
            throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${sv}`);
          }
        }
        if (options.schema instanceof Object)
          this.schema = options.schema;
        else if (opt2)
          this.schema = new Schema.Schema(Object.assign(opt2, options));
        else
          throw new Error(`With a null YAML version, the { schema: Schema } option is required`);
      }
      // json & jsonArg are only used from toJSON()
      toJS({ json, jsonArg, mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        const ctx3 = {
          anchors: /* @__PURE__ */ new Map(),
          doc: this,
          keep: !json,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this.contents, jsonArg ?? "", ctx3);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx3.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
      /**
       * A JSON representation of the document `contents`.
       *
       * @param jsonArg Used by `JSON.stringify` to indicate the array index or
       *   property name.
       */
      toJSON(jsonArg, onAnchor) {
        return this.toJS({ json: true, jsonArg, mapAsMap: false, onAnchor });
      }
      /** A YAML representation of the document. */
      toString(options = {}) {
        if (this.errors.length > 0)
          throw new Error("Document with errors cannot be stringified");
        if ("indent" in options && (!Number.isInteger(options.indent) || Number(options.indent) <= 0)) {
          const s = JSON.stringify(options.indent);
          throw new Error(`"indent" option must be a positive integer, not ${s}`);
        }
        return stringifyDocument.stringifyDocument(this, options);
      }
    };
    function assertCollection(contents) {
      if (identity.isCollection(contents))
        return true;
      throw new Error("Expected a YAML collection as document contents");
    }
    exports.Document = Document;
  }
});

// node_modules/yaml/dist/errors.js
var require_errors = __commonJS({
  "node_modules/yaml/dist/errors.js"(exports) {
    "use strict";
    var YAMLError = class extends Error {
      constructor(name, pos, code, message) {
        super();
        this.name = name;
        this.code = code;
        this.message = message;
        this.pos = pos;
      }
    };
    var YAMLParseError = class extends YAMLError {
      constructor(pos, code, message) {
        super("YAMLParseError", pos, code, message);
      }
    };
    var YAMLWarning = class extends YAMLError {
      constructor(pos, code, message) {
        super("YAMLWarning", pos, code, message);
      }
    };
    var prettifyError = (src, lc) => (error) => {
      if (error.pos[0] === -1)
        return;
      error.linePos = error.pos.map((pos) => lc.linePos(pos));
      const { line, col } = error.linePos[0];
      error.message += ` at line ${line}, column ${col}`;
      let ci = col - 1;
      let lineStr = src.substring(lc.lineStarts[line - 1], lc.lineStarts[line]).replace(/[\n\r]+$/, "");
      if (ci >= 60 && lineStr.length > 80) {
        const trimStart = Math.min(ci - 39, lineStr.length - 79);
        lineStr = "\u2026" + lineStr.substring(trimStart);
        ci -= trimStart - 1;
      }
      if (lineStr.length > 80)
        lineStr = lineStr.substring(0, 79) + "\u2026";
      if (line > 1 && /^ *$/.test(lineStr.substring(0, ci))) {
        let prev = src.substring(lc.lineStarts[line - 2], lc.lineStarts[line - 1]);
        if (prev.length > 80)
          prev = prev.substring(0, 79) + "\u2026\n";
        lineStr = prev + lineStr;
      }
      if (/[^ ]/.test(lineStr)) {
        let count = 1;
        const end = error.linePos[1];
        if (end?.line === line && end.col > col) {
          count = Math.max(1, Math.min(end.col - col, 80 - ci));
        }
        const pointer = " ".repeat(ci) + "^".repeat(count);
        error.message += `:

${lineStr}
${pointer}
`;
      }
    };
    exports.YAMLError = YAMLError;
    exports.YAMLParseError = YAMLParseError;
    exports.YAMLWarning = YAMLWarning;
    exports.prettifyError = prettifyError;
  }
});

// node_modules/yaml/dist/compose/resolve-props.js
var require_resolve_props = __commonJS({
  "node_modules/yaml/dist/compose/resolve-props.js"(exports) {
    "use strict";
    function resolveProps(tokens, { flow, indicator, next, offset, onError, parentIndent, startOnNewline }) {
      let spaceBefore = false;
      let atNewline = startOnNewline;
      let hasSpace = startOnNewline;
      let comment = "";
      let commentSep = "";
      let hasNewline = false;
      let reqSpace = false;
      let tab = null;
      let anchor = null;
      let tag = null;
      let newlineAfterProp = null;
      let comma = null;
      let found = null;
      let start = null;
      for (const token of tokens) {
        if (reqSpace) {
          if (token.type !== "space" && token.type !== "newline" && token.type !== "comma")
            onError(token.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
          reqSpace = false;
        }
        if (tab) {
          if (atNewline && token.type !== "comment" && token.type !== "newline") {
            onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
          }
          tab = null;
        }
        switch (token.type) {
          case "space":
            if (!flow && (indicator !== "doc-start" || next?.type !== "flow-collection") && token.source.includes("	")) {
              tab = token;
            }
            hasSpace = true;
            break;
          case "comment": {
            if (!hasSpace)
              onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
            const cb = token.source.substring(1) || " ";
            if (!comment)
              comment = cb;
            else
              comment += commentSep + cb;
            commentSep = "";
            atNewline = false;
            break;
          }
          case "newline":
            if (atNewline) {
              if (comment)
                comment += token.source;
              else if (!found || indicator !== "seq-item-ind")
                spaceBefore = true;
            } else
              commentSep += token.source;
            atNewline = true;
            hasNewline = true;
            if (anchor || tag)
              newlineAfterProp = token;
            hasSpace = true;
            break;
          case "anchor":
            if (anchor)
              onError(token, "MULTIPLE_ANCHORS", "A node can have at most one anchor");
            if (token.source.endsWith(":"))
              onError(token.offset + token.source.length - 1, "BAD_ALIAS", "Anchor ending in : is ambiguous", true);
            anchor = token;
            start ?? (start = token.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          case "tag": {
            if (tag)
              onError(token, "MULTIPLE_TAGS", "A node can have at most one tag");
            tag = token;
            start ?? (start = token.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          }
          case indicator:
            if (anchor || tag)
              onError(token, "BAD_PROP_ORDER", `Anchors and tags must be after the ${token.source} indicator`);
            if (found)
              onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.source} in ${flow ?? "collection"}`);
            found = token;
            atNewline = indicator === "seq-item-ind" || indicator === "explicit-key-ind";
            hasSpace = false;
            break;
          case "comma":
            if (flow) {
              if (comma)
                onError(token, "UNEXPECTED_TOKEN", `Unexpected , in ${flow}`);
              comma = token;
              atNewline = false;
              hasSpace = false;
              break;
            }
          // else fallthrough
          default:
            onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.type} token`);
            atNewline = false;
            hasSpace = false;
        }
      }
      const last = tokens[tokens.length - 1];
      const end = last ? last.offset + last.source.length : offset;
      if (reqSpace && next && next.type !== "space" && next.type !== "newline" && next.type !== "comma" && (next.type !== "scalar" || next.source !== "")) {
        onError(next.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
      }
      if (tab && (atNewline && tab.indent <= parentIndent || next?.type === "block-map" || next?.type === "block-seq"))
        onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
      return {
        comma,
        found,
        spaceBefore,
        comment,
        hasNewline,
        anchor,
        tag,
        newlineAfterProp,
        end,
        start: start ?? end
      };
    }
    exports.resolveProps = resolveProps;
  }
});

// node_modules/yaml/dist/compose/util-contains-newline.js
var require_util_contains_newline = __commonJS({
  "node_modules/yaml/dist/compose/util-contains-newline.js"(exports) {
    "use strict";
    function containsNewline(key) {
      if (!key)
        return null;
      switch (key.type) {
        case "alias":
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          if (key.source.includes("\n"))
            return true;
          if (key.end) {
            for (const st of key.end)
              if (st.type === "newline")
                return true;
          }
          return false;
        case "flow-collection":
          for (const it of key.items) {
            for (const st of it.start)
              if (st.type === "newline")
                return true;
            if (it.sep) {
              for (const st of it.sep)
                if (st.type === "newline")
                  return true;
            }
            if (containsNewline(it.key) || containsNewline(it.value))
              return true;
          }
          return false;
        default:
          return true;
      }
    }
    exports.containsNewline = containsNewline;
  }
});

// node_modules/yaml/dist/compose/util-flow-indent-check.js
var require_util_flow_indent_check = __commonJS({
  "node_modules/yaml/dist/compose/util-flow-indent-check.js"(exports) {
    "use strict";
    var utilContainsNewline = require_util_contains_newline();
    function flowIndentCheck(indent, fc, onError) {
      if (fc?.type === "flow-collection") {
        const end = fc.end[0];
        if (end.indent === indent && (end.source === "]" || end.source === "}") && utilContainsNewline.containsNewline(fc)) {
          const msg = "Flow end indicator should be more indented than parent";
          onError(end, "BAD_INDENT", msg, true);
        }
      }
    }
    exports.flowIndentCheck = flowIndentCheck;
  }
});

// node_modules/yaml/dist/compose/util-map-includes.js
var require_util_map_includes = __commonJS({
  "node_modules/yaml/dist/compose/util-map-includes.js"(exports) {
    "use strict";
    var identity = require_identity();
    function mapIncludes(ctx3, items, search) {
      const { uniqueKeys } = ctx3.options;
      if (uniqueKeys === false)
        return false;
      const isEqual = typeof uniqueKeys === "function" ? uniqueKeys : (a, b) => a === b || identity.isScalar(a) && identity.isScalar(b) && a.value === b.value;
      return items.some((pair) => isEqual(pair.key, search));
    }
    exports.mapIncludes = mapIncludes;
  }
});

// node_modules/yaml/dist/compose/resolve-block-map.js
var require_resolve_block_map = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-map.js"(exports) {
    "use strict";
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    var utilMapIncludes = require_util_map_includes();
    var startColMsg = "All mapping items must start at the same column";
    function resolveBlockMap({ composeNode, composeEmptyNode }, ctx3, bm, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLMap.YAMLMap;
      const map = new NodeClass(ctx3.schema);
      if (ctx3.atRoot)
        ctx3.atRoot = false;
      let offset = bm.offset;
      let commentEnd = null;
      for (const collItem of bm.items) {
        const { start, key, sep, value } = collItem;
        const keyProps = resolveProps.resolveProps(start, {
          indicator: "explicit-key-ind",
          next: key ?? sep?.[0],
          offset,
          onError,
          parentIndent: bm.indent,
          startOnNewline: true
        });
        const implicitKey = !keyProps.found;
        if (implicitKey) {
          if (key) {
            if (key.type === "block-seq")
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "A block sequence may not be used as an implicit map key");
            else if ("indent" in key && key.indent !== bm.indent)
              onError(offset, "BAD_INDENT", startColMsg);
          }
          if (!keyProps.anchor && !keyProps.tag && !sep) {
            commentEnd = keyProps.end;
            if (keyProps.comment) {
              if (map.comment)
                map.comment += "\n" + keyProps.comment;
              else
                map.comment = keyProps.comment;
            }
            continue;
          }
          if (keyProps.newlineAfterProp || utilContainsNewline.containsNewline(key)) {
            onError(key ?? start[start.length - 1], "MULTILINE_IMPLICIT_KEY", "Implicit keys need to be on a single line");
          }
        } else if (keyProps.found?.indent !== bm.indent) {
          onError(offset, "BAD_INDENT", startColMsg);
        }
        ctx3.atKey = true;
        const keyStart = keyProps.end;
        const keyNode = key ? composeNode(ctx3, key, keyProps, onError) : composeEmptyNode(ctx3, keyStart, start, null, keyProps, onError);
        if (ctx3.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bm.indent, key, onError);
        ctx3.atKey = false;
        if (utilMapIncludes.mapIncludes(ctx3, map.items, keyNode))
          onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
        const valueProps = resolveProps.resolveProps(sep ?? [], {
          indicator: "map-value-ind",
          next: value,
          offset: keyNode.range[2],
          onError,
          parentIndent: bm.indent,
          startOnNewline: !key || key.type === "block-scalar"
        });
        offset = valueProps.end;
        if (valueProps.found) {
          if (implicitKey) {
            if (value?.type === "block-map" && !valueProps.hasNewline)
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "Nested mappings are not allowed in compact mappings");
            if (ctx3.options.strict && keyProps.start < valueProps.found.offset - 1024)
              onError(keyNode.range, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit block mapping key");
          }
          const valueNode = value ? composeNode(ctx3, value, valueProps, onError) : composeEmptyNode(ctx3, offset, sep, null, valueProps, onError);
          if (ctx3.schema.compat)
            utilFlowIndentCheck.flowIndentCheck(bm.indent, value, onError);
          offset = valueNode.range[2];
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx3.options.keepSourceTokens)
            pair.srcToken = collItem;
          map.items.push(pair);
        } else {
          if (implicitKey)
            onError(keyNode.range, "MISSING_CHAR", "Implicit map keys need to be followed by map values");
          if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode);
          if (ctx3.options.keepSourceTokens)
            pair.srcToken = collItem;
          map.items.push(pair);
        }
      }
      if (commentEnd && commentEnd < offset)
        onError(commentEnd, "IMPOSSIBLE", "Map comment with trailing content");
      map.range = [bm.offset, offset, commentEnd ?? offset];
      return map;
    }
    exports.resolveBlockMap = resolveBlockMap;
  }
});

// node_modules/yaml/dist/compose/resolve-block-seq.js
var require_resolve_block_seq = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-seq.js"(exports) {
    "use strict";
    var YAMLSeq = require_YAMLSeq();
    var resolveProps = require_resolve_props();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    function resolveBlockSeq({ composeNode, composeEmptyNode }, ctx3, bs, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLSeq.YAMLSeq;
      const seq = new NodeClass(ctx3.schema);
      if (ctx3.atRoot)
        ctx3.atRoot = false;
      if (ctx3.atKey)
        ctx3.atKey = false;
      let offset = bs.offset;
      let commentEnd = null;
      for (const { start, value } of bs.items) {
        const props = resolveProps.resolveProps(start, {
          indicator: "seq-item-ind",
          next: value,
          offset,
          onError,
          parentIndent: bs.indent,
          startOnNewline: true
        });
        if (!props.found) {
          if (props.anchor || props.tag || value) {
            if (value?.type === "block-seq")
              onError(props.end, "BAD_INDENT", "All sequence items must start at the same column");
            else
              onError(offset, "MISSING_CHAR", "Sequence item without - indicator");
          } else {
            commentEnd = props.end;
            if (props.comment)
              seq.comment = props.comment;
            continue;
          }
        }
        const node = value ? composeNode(ctx3, value, props, onError) : composeEmptyNode(ctx3, props.end, start, null, props, onError);
        if (ctx3.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bs.indent, value, onError);
        offset = node.range[2];
        seq.items.push(node);
      }
      seq.range = [bs.offset, offset, commentEnd ?? offset];
      return seq;
    }
    exports.resolveBlockSeq = resolveBlockSeq;
  }
});

// node_modules/yaml/dist/compose/resolve-end.js
var require_resolve_end = __commonJS({
  "node_modules/yaml/dist/compose/resolve-end.js"(exports) {
    "use strict";
    function resolveEnd(end, offset, reqSpace, onError) {
      let comment = "";
      if (end) {
        let hasSpace = false;
        let sep = "";
        for (const token of end) {
          const { source, type } = token;
          switch (type) {
            case "space":
              hasSpace = true;
              break;
            case "comment": {
              if (reqSpace && !hasSpace)
                onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
              const cb = source.substring(1) || " ";
              if (!comment)
                comment = cb;
              else
                comment += sep + cb;
              sep = "";
              break;
            }
            case "newline":
              if (comment)
                sep += source;
              hasSpace = true;
              break;
            default:
              onError(token, "UNEXPECTED_TOKEN", `Unexpected ${type} at node end`);
          }
          offset += source.length;
        }
      }
      return { comment, offset };
    }
    exports.resolveEnd = resolveEnd;
  }
});

// node_modules/yaml/dist/compose/resolve-flow-collection.js
var require_resolve_flow_collection = __commonJS({
  "node_modules/yaml/dist/compose/resolve-flow-collection.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilMapIncludes = require_util_map_includes();
    var blockMsg = "Block collections are not allowed within flow collections";
    var isBlock = (token) => token && (token.type === "block-map" || token.type === "block-seq");
    function resolveFlowCollection({ composeNode, composeEmptyNode }, ctx3, fc, onError, tag) {
      const isMap = fc.start.source === "{";
      const fcName = isMap ? "flow map" : "flow sequence";
      const NodeClass = tag?.nodeClass ?? (isMap ? YAMLMap.YAMLMap : YAMLSeq.YAMLSeq);
      const coll = new NodeClass(ctx3.schema);
      coll.flow = true;
      const atRoot = ctx3.atRoot;
      if (atRoot)
        ctx3.atRoot = false;
      if (ctx3.atKey)
        ctx3.atKey = false;
      let offset = fc.offset + fc.start.source.length;
      for (let i = 0; i < fc.items.length; ++i) {
        const collItem = fc.items[i];
        const { start, key, sep, value } = collItem;
        const props = resolveProps.resolveProps(start, {
          flow: fcName,
          indicator: "explicit-key-ind",
          next: key ?? sep?.[0],
          offset,
          onError,
          parentIndent: fc.indent,
          startOnNewline: false
        });
        if (!props.found) {
          if (!props.anchor && !props.tag && !sep && !value) {
            if (i === 0 && props.comma)
              onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
            else if (i < fc.items.length - 1)
              onError(props.start, "UNEXPECTED_TOKEN", `Unexpected empty item in ${fcName}`);
            if (props.comment) {
              if (coll.comment)
                coll.comment += "\n" + props.comment;
              else
                coll.comment = props.comment;
            }
            offset = props.end;
            continue;
          }
          if (!isMap && ctx3.options.strict && utilContainsNewline.containsNewline(key))
            onError(
              key,
              // checked by containsNewline()
              "MULTILINE_IMPLICIT_KEY",
              "Implicit keys of flow sequence pairs need to be on a single line"
            );
        }
        if (i === 0) {
          if (props.comma)
            onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
        } else {
          if (!props.comma)
            onError(props.start, "MISSING_CHAR", `Missing , between ${fcName} items`);
          if (props.comment) {
            let prevItemComment = "";
            loop: for (const st of start) {
              switch (st.type) {
                case "comma":
                case "space":
                  break;
                case "comment":
                  prevItemComment = st.source.substring(1);
                  break loop;
                default:
                  break loop;
              }
            }
            if (prevItemComment) {
              let prev = coll.items[coll.items.length - 1];
              if (identity.isPair(prev))
                prev = prev.value ?? prev.key;
              if (prev.comment)
                prev.comment += "\n" + prevItemComment;
              else
                prev.comment = prevItemComment;
              props.comment = props.comment.substring(prevItemComment.length + 1);
            }
          }
        }
        if (!isMap && !sep && !props.found) {
          const valueNode = value ? composeNode(ctx3, value, props, onError) : composeEmptyNode(ctx3, props.end, sep, null, props, onError);
          coll.items.push(valueNode);
          offset = valueNode.range[2];
          if (isBlock(value))
            onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
        } else {
          ctx3.atKey = true;
          const keyStart = props.end;
          const keyNode = key ? composeNode(ctx3, key, props, onError) : composeEmptyNode(ctx3, keyStart, start, null, props, onError);
          if (isBlock(key))
            onError(keyNode.range, "BLOCK_IN_FLOW", blockMsg);
          ctx3.atKey = false;
          const valueProps = resolveProps.resolveProps(sep ?? [], {
            flow: fcName,
            indicator: "map-value-ind",
            next: value,
            offset: keyNode.range[2],
            onError,
            parentIndent: fc.indent,
            startOnNewline: false
          });
          if (valueProps.found) {
            if (!isMap && !props.found && ctx3.options.strict) {
              if (sep)
                for (const st of sep) {
                  if (st === valueProps.found)
                    break;
                  if (st.type === "newline") {
                    onError(st, "MULTILINE_IMPLICIT_KEY", "Implicit keys of flow sequence pairs need to be on a single line");
                    break;
                  }
                }
              if (props.start < valueProps.found.offset - 1024)
                onError(valueProps.found, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit flow sequence key");
            }
          } else if (value) {
            if ("source" in value && value.source?.[0] === ":")
              onError(value, "MISSING_CHAR", `Missing space after : in ${fcName}`);
            else
              onError(valueProps.start, "MISSING_CHAR", `Missing , or : between ${fcName} items`);
          }
          const valueNode = value ? composeNode(ctx3, value, valueProps, onError) : valueProps.found ? composeEmptyNode(ctx3, valueProps.end, sep, null, valueProps, onError) : null;
          if (valueNode) {
            if (isBlock(value))
              onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
          } else if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx3.options.keepSourceTokens)
            pair.srcToken = collItem;
          if (isMap) {
            const map = coll;
            if (utilMapIncludes.mapIncludes(ctx3, map.items, keyNode))
              onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
            map.items.push(pair);
          } else {
            const map = new YAMLMap.YAMLMap(ctx3.schema);
            map.flow = true;
            map.items.push(pair);
            const endRange = (valueNode ?? keyNode).range;
            map.range = [keyNode.range[0], endRange[1], endRange[2]];
            coll.items.push(map);
          }
          offset = valueNode ? valueNode.range[2] : valueProps.end;
        }
      }
      const expectedEnd = isMap ? "}" : "]";
      const [ce, ...ee] = fc.end;
      let cePos = offset;
      if (ce?.source === expectedEnd)
        cePos = ce.offset + ce.source.length;
      else {
        const name = fcName[0].toUpperCase() + fcName.substring(1);
        const msg = atRoot ? `${name} must end with a ${expectedEnd}` : `${name} in block collection must be sufficiently indented and end with a ${expectedEnd}`;
        onError(offset, atRoot ? "MISSING_CHAR" : "BAD_INDENT", msg);
        if (ce && ce.source.length !== 1)
          ee.unshift(ce);
      }
      if (ee.length > 0) {
        const end = resolveEnd.resolveEnd(ee, cePos, ctx3.options.strict, onError);
        if (end.comment) {
          if (coll.comment)
            coll.comment += "\n" + end.comment;
          else
            coll.comment = end.comment;
        }
        coll.range = [fc.offset, cePos, end.offset];
      } else {
        coll.range = [fc.offset, cePos, cePos];
      }
      return coll;
    }
    exports.resolveFlowCollection = resolveFlowCollection;
  }
});

// node_modules/yaml/dist/compose/compose-collection.js
var require_compose_collection = __commonJS({
  "node_modules/yaml/dist/compose/compose-collection.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveBlockMap = require_resolve_block_map();
    var resolveBlockSeq = require_resolve_block_seq();
    var resolveFlowCollection = require_resolve_flow_collection();
    function resolveCollection(CN, ctx3, token, onError, tagName, tag) {
      const coll = token.type === "block-map" ? resolveBlockMap.resolveBlockMap(CN, ctx3, token, onError, tag) : token.type === "block-seq" ? resolveBlockSeq.resolveBlockSeq(CN, ctx3, token, onError, tag) : resolveFlowCollection.resolveFlowCollection(CN, ctx3, token, onError, tag);
      const Coll = coll.constructor;
      if (tagName === "!" || tagName === Coll.tagName) {
        coll.tag = Coll.tagName;
        return coll;
      }
      if (tagName)
        coll.tag = tagName;
      return coll;
    }
    function composeCollection(CN, ctx3, token, props, onError) {
      const tagToken = props.tag;
      const tagName = !tagToken ? null : ctx3.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg));
      if (token.type === "block-seq") {
        const { anchor, newlineAfterProp: nl } = props;
        const lastProp = anchor && tagToken ? anchor.offset > tagToken.offset ? anchor : tagToken : anchor ?? tagToken;
        if (lastProp && (!nl || nl.offset < lastProp.offset)) {
          const message = "Missing newline after block sequence props";
          onError(lastProp, "MISSING_CHAR", message);
        }
      }
      const expType = token.type === "block-map" ? "map" : token.type === "block-seq" ? "seq" : token.start.source === "{" ? "map" : "seq";
      if (!tagToken || !tagName || tagName === "!" || tagName === YAMLMap.YAMLMap.tagName && expType === "map" || tagName === YAMLSeq.YAMLSeq.tagName && expType === "seq") {
        return resolveCollection(CN, ctx3, token, onError, tagName);
      }
      let tag = ctx3.schema.tags.find((t) => t.tag === tagName && t.collection === expType);
      if (!tag) {
        const kt = ctx3.schema.knownTags[tagName];
        if (kt?.collection === expType) {
          ctx3.schema.tags.push(Object.assign({}, kt, { default: false }));
          tag = kt;
        } else {
          if (kt) {
            onError(tagToken, "BAD_COLLECTION_TYPE", `${kt.tag} used for ${expType} collection, but expects ${kt.collection ?? "scalar"}`, true);
          } else {
            onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, true);
          }
          return resolveCollection(CN, ctx3, token, onError, tagName);
        }
      }
      const coll = resolveCollection(CN, ctx3, token, onError, tagName, tag);
      const res = tag.resolve?.(coll, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg), ctx3.options) ?? coll;
      const node = identity.isNode(res) ? res : new Scalar.Scalar(res);
      node.range = coll.range;
      node.tag = tagName;
      if (tag?.format)
        node.format = tag.format;
      return node;
    }
    exports.composeCollection = composeCollection;
  }
});

// node_modules/yaml/dist/compose/resolve-block-scalar.js
var require_resolve_block_scalar = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-scalar.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    function resolveBlockScalar(ctx3, scalar, onError) {
      const start = scalar.offset;
      const header = parseBlockScalarHeader(scalar, ctx3.options.strict, onError);
      if (!header)
        return { value: "", type: null, comment: "", range: [start, start, start] };
      const type = header.mode === ">" ? Scalar.Scalar.BLOCK_FOLDED : Scalar.Scalar.BLOCK_LITERAL;
      const lines = scalar.source ? splitLines(scalar.source) : [];
      let chompStart = lines.length;
      for (let i = lines.length - 1; i >= 0; --i) {
        const content = lines[i][1];
        if (content === "" || content === "\r")
          chompStart = i;
        else
          break;
      }
      if (chompStart === 0) {
        const value2 = header.chomp === "+" && lines.length > 0 ? "\n".repeat(Math.max(1, lines.length - 1)) : "";
        let end2 = start + header.length;
        if (scalar.source)
          end2 += scalar.source.length;
        return { value: value2, type, comment: header.comment, range: [start, end2, end2] };
      }
      let trimIndent = scalar.indent + header.indent;
      let offset = scalar.offset + header.length;
      let contentStart = 0;
      for (let i = 0; i < chompStart; ++i) {
        const [indent, content] = lines[i];
        if (content === "" || content === "\r") {
          if (header.indent === 0 && indent.length > trimIndent)
            trimIndent = indent.length;
        } else {
          if (indent.length < trimIndent) {
            const message = "Block scalars with more-indented leading empty lines must use an explicit indentation indicator";
            onError(offset + indent.length, "MISSING_CHAR", message);
          }
          if (header.indent === 0)
            trimIndent = indent.length;
          contentStart = i;
          if (trimIndent === 0 && !ctx3.atRoot) {
            const message = "Block scalar values in collections must be indented";
            onError(offset, "BAD_INDENT", message);
          }
          break;
        }
        offset += indent.length + content.length + 1;
      }
      for (let i = lines.length - 1; i >= chompStart; --i) {
        if (lines[i][0].length > trimIndent)
          chompStart = i + 1;
      }
      let value = "";
      let sep = "";
      let prevMoreIndented = false;
      for (let i = 0; i < contentStart; ++i)
        value += lines[i][0].slice(trimIndent) + "\n";
      for (let i = contentStart; i < chompStart; ++i) {
        let [indent, content] = lines[i];
        offset += indent.length + content.length + 1;
        const crlf = content[content.length - 1] === "\r";
        if (crlf)
          content = content.slice(0, -1);
        if (content && indent.length < trimIndent) {
          const src = header.indent ? "explicit indentation indicator" : "first line";
          const message = `Block scalar lines must not be less indented than their ${src}`;
          onError(offset - content.length - (crlf ? 2 : 1), "BAD_INDENT", message);
          indent = "";
        }
        if (type === Scalar.Scalar.BLOCK_LITERAL) {
          value += sep + indent.slice(trimIndent) + content;
          sep = "\n";
        } else if (indent.length > trimIndent || content[0] === "	") {
          if (sep === " ")
            sep = "\n";
          else if (!prevMoreIndented && sep === "\n")
            sep = "\n\n";
          value += sep + indent.slice(trimIndent) + content;
          sep = "\n";
          prevMoreIndented = true;
        } else if (content === "") {
          if (sep === "\n")
            value += "\n";
          else
            sep = "\n";
        } else {
          value += sep + content;
          sep = " ";
          prevMoreIndented = false;
        }
      }
      switch (header.chomp) {
        case "-":
          break;
        case "+":
          for (let i = chompStart; i < lines.length; ++i)
            value += "\n" + lines[i][0].slice(trimIndent);
          if (value[value.length - 1] !== "\n")
            value += "\n";
          break;
        default:
          value += "\n";
      }
      const end = start + header.length + scalar.source.length;
      return { value, type, comment: header.comment, range: [start, end, end] };
    }
    function parseBlockScalarHeader({ offset, props }, strict, onError) {
      if (props[0].type !== "block-scalar-header") {
        onError(props[0], "IMPOSSIBLE", "Block scalar header not found");
        return null;
      }
      const { source } = props[0];
      const mode = source[0];
      let indent = 0;
      let chomp = "";
      let error = -1;
      for (let i = 1; i < source.length; ++i) {
        const ch = source[i];
        if (!chomp && (ch === "-" || ch === "+"))
          chomp = ch;
        else {
          const n = Number(ch);
          if (!indent && n)
            indent = n;
          else if (error === -1)
            error = offset + i;
        }
      }
      if (error !== -1)
        onError(error, "UNEXPECTED_TOKEN", `Block scalar header includes extra characters: ${source}`);
      let hasSpace = false;
      let comment = "";
      let length = source.length;
      for (let i = 1; i < props.length; ++i) {
        const token = props[i];
        switch (token.type) {
          case "space":
            hasSpace = true;
          // fallthrough
          case "newline":
            length += token.source.length;
            break;
          case "comment":
            if (strict && !hasSpace) {
              const message = "Comments must be separated from other tokens by white space characters";
              onError(token, "MISSING_CHAR", message);
            }
            length += token.source.length;
            comment = token.source.substring(1);
            break;
          case "error":
            onError(token, "UNEXPECTED_TOKEN", token.message);
            length += token.source.length;
            break;
          /* istanbul ignore next should not happen */
          default: {
            const message = `Unexpected token in block scalar header: ${token.type}`;
            onError(token, "UNEXPECTED_TOKEN", message);
            const ts = token.source;
            if (ts && typeof ts === "string")
              length += ts.length;
          }
        }
      }
      return { mode, indent, chomp, comment, length };
    }
    function splitLines(source) {
      const split = source.split(/\n( *)/);
      const first = split[0];
      const m = first.match(/^( *)/);
      const line0 = m?.[1] ? [m[1], first.slice(m[1].length)] : ["", first];
      const lines = [line0];
      for (let i = 1; i < split.length; i += 2)
        lines.push([split[i], split[i + 1]]);
      return lines;
    }
    exports.resolveBlockScalar = resolveBlockScalar;
  }
});

// node_modules/yaml/dist/compose/resolve-flow-scalar.js
var require_resolve_flow_scalar = __commonJS({
  "node_modules/yaml/dist/compose/resolve-flow-scalar.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var resolveEnd = require_resolve_end();
    function resolveFlowScalar(scalar, strict, onError) {
      const { offset, type, source, end } = scalar;
      let _type;
      let value;
      const _onError = (rel, code, msg) => onError(offset + rel, code, msg);
      switch (type) {
        case "scalar":
          _type = Scalar.Scalar.PLAIN;
          value = plainValue(source, _onError);
          break;
        case "single-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_SINGLE;
          value = singleQuotedValue(source, _onError);
          break;
        case "double-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_DOUBLE;
          value = doubleQuotedValue(source, _onError);
          break;
        /* istanbul ignore next should not happen */
        default:
          onError(scalar, "UNEXPECTED_TOKEN", `Expected a flow scalar value, but found: ${type}`);
          return {
            value: "",
            type: null,
            comment: "",
            range: [offset, offset + source.length, offset + source.length]
          };
      }
      const valueEnd = offset + source.length;
      const re = resolveEnd.resolveEnd(end, valueEnd, strict, onError);
      return {
        value,
        type: _type,
        comment: re.comment,
        range: [offset, valueEnd, re.offset]
      };
    }
    function plainValue(source, onError) {
      let badChar = "";
      switch (source[0]) {
        /* istanbul ignore next should not happen */
        case "	":
          badChar = "a tab character";
          break;
        case ",":
          badChar = "flow indicator character ,";
          break;
        case "%":
          badChar = "directive indicator character %";
          break;
        case "|":
        case ">": {
          badChar = `block scalar indicator ${source[0]}`;
          break;
        }
        case "@":
        case "`": {
          badChar = `reserved character ${source[0]}`;
          break;
        }
      }
      if (badChar)
        onError(0, "BAD_SCALAR_START", `Plain value cannot start with ${badChar}`);
      return unfoldLines(source);
    }
    function singleQuotedValue(source, onError) {
      if (source[source.length - 1] !== "'" || source.length === 1)
        onError(source.length, "MISSING_CHAR", "Missing closing 'quote");
      return unfoldLines(source.slice(1, -1)).replace(/''/g, "'");
    }
    function unfoldLines(source) {
      const line = /(.*?)\r?\n/sy;
      let match = line.exec(source);
      if (!match)
        return source;
      let trimEnd, trimBoth;
      try {
        trimEnd = new RegExp("(?<![ 	])[ 	]+$");
        trimBoth = new RegExp("^[ 	]+|(?<![ 	])[ 	]+$", "g");
      } catch {
        trimEnd = /[ \t]+$/;
        trimBoth = /^[ \t]+|[ \t]+$/g;
      }
      let res = match[1].replace(trimEnd, "");
      let sep = " ";
      let pos = line.lastIndex;
      while (match = line.exec(source)) {
        const lm = match[1].replace(trimBoth, "");
        if (lm === "") {
          if (sep === "\n")
            res += sep;
          else
            sep = "\n";
        } else {
          res += sep + lm;
          sep = " ";
        }
        pos = line.lastIndex;
      }
      const last = /[ \t]*(.*)/sy;
      last.lastIndex = pos;
      match = last.exec(source);
      return res + sep + (match?.[1] ?? "");
    }
    function doubleQuotedValue(source, onError) {
      let res = "";
      for (let i = 1; i < source.length - 1; ++i) {
        const ch = source[i];
        if (ch === "\r" && source[i + 1] === "\n")
          continue;
        if (ch === "\n") {
          const { fold, offset } = foldNewline(source, i);
          res += fold;
          i = offset;
        } else if (ch === "\\") {
          let next = source[++i];
          const cc = escapeCodes[next];
          if (cc)
            res += cc;
          else if (next === "\n") {
            next = source[i + 1];
            while (next === " " || next === "	")
              next = source[++i + 1];
          } else if (next === "\r" && source[i + 1] === "\n") {
            next = source[++i + 1];
            while (next === " " || next === "	")
              next = source[++i + 1];
          } else if (next === "x" || next === "u" || next === "U") {
            const length = next === "x" ? 2 : next === "u" ? 4 : 8;
            res += parseCharCode(source, i + 1, length, onError);
            i += length;
          } else {
            const raw = source.substr(i - 1, 2);
            onError(i - 1, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
            res += raw;
          }
        } else if (ch === " " || ch === "	") {
          const wsStart = i;
          let next = source[i + 1];
          while (next === " " || next === "	")
            next = source[++i + 1];
          if (next !== "\n" && !(next === "\r" && source[i + 2] === "\n"))
            res += i > wsStart ? source.slice(wsStart, i + 1) : ch;
        } else {
          res += ch;
        }
      }
      if (source[source.length - 1] !== '"' || source.length === 1)
        onError(source.length, "MISSING_CHAR", 'Missing closing "quote');
      return res;
    }
    function foldNewline(source, offset) {
      let fold = "";
      let ch = source[offset + 1];
      while (ch === " " || ch === "	" || ch === "\n" || ch === "\r") {
        if (ch === "\r" && source[offset + 2] !== "\n")
          break;
        if (ch === "\n")
          fold += "\n";
        offset += 1;
        ch = source[offset + 1];
      }
      if (!fold)
        fold = " ";
      return { fold, offset };
    }
    var escapeCodes = {
      "0": "\0",
      // null character
      a: "\x07",
      // bell character
      b: "\b",
      // backspace
      e: "\x1B",
      // escape character
      f: "\f",
      // form feed
      n: "\n",
      // line feed
      r: "\r",
      // carriage return
      t: "	",
      // horizontal tab
      v: "\v",
      // vertical tab
      N: "\x85",
      // Unicode next line
      _: "\xA0",
      // Unicode non-breaking space
      L: "\u2028",
      // Unicode line separator
      P: "\u2029",
      // Unicode paragraph separator
      " ": " ",
      '"': '"',
      "/": "/",
      "\\": "\\",
      "	": "	"
    };
    function parseCharCode(source, offset, length, onError) {
      const cc = source.substr(offset, length);
      const ok = cc.length === length && /^[0-9a-fA-F]+$/.test(cc);
      const code = ok ? parseInt(cc, 16) : NaN;
      try {
        return String.fromCodePoint(code);
      } catch {
        const raw = source.substr(offset - 2, length + 2);
        onError(offset - 2, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
        return raw;
      }
    }
    exports.resolveFlowScalar = resolveFlowScalar;
  }
});

// node_modules/yaml/dist/compose/compose-scalar.js
var require_compose_scalar = __commonJS({
  "node_modules/yaml/dist/compose/compose-scalar.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    function composeScalar(ctx3, token, tagToken, onError) {
      const { value, type, comment, range } = token.type === "block-scalar" ? resolveBlockScalar.resolveBlockScalar(ctx3, token, onError) : resolveFlowScalar.resolveFlowScalar(token, ctx3.options.strict, onError);
      const tagName = tagToken ? ctx3.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg)) : null;
      let tag;
      if (ctx3.options.stringKeys && ctx3.atKey) {
        tag = ctx3.schema[identity.SCALAR];
      } else if (tagName)
        tag = findScalarTagByName(ctx3.schema, value, tagName, tagToken, onError);
      else if (token.type === "scalar")
        tag = findScalarTagByTest(ctx3, value, token, onError);
      else
        tag = ctx3.schema[identity.SCALAR];
      let scalar;
      try {
        const res = tag.resolve(value, (msg) => onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg), ctx3.options);
        scalar = identity.isScalar(res) ? res : new Scalar.Scalar(res);
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg);
        scalar = new Scalar.Scalar(value);
      }
      scalar.range = range;
      scalar.source = value;
      if (type)
        scalar.type = type;
      if (tagName)
        scalar.tag = tagName;
      if (tag.format)
        scalar.format = tag.format;
      if (comment)
        scalar.comment = comment;
      return scalar;
    }
    function findScalarTagByName(schema, value, tagName, tagToken, onError) {
      if (tagName === "!")
        return schema[identity.SCALAR];
      const matchWithTest = [];
      for (const tag of schema.tags) {
        if (!tag.collection && tag.tag === tagName) {
          if (tag.default && tag.test)
            matchWithTest.push(tag);
          else
            return tag;
        }
      }
      for (const tag of matchWithTest)
        if (tag.test?.test(value))
          return tag;
      const kt = schema.knownTags[tagName];
      if (kt && !kt.collection) {
        schema.tags.push(Object.assign({}, kt, { default: false, test: void 0 }));
        return kt;
      }
      onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, tagName !== "tag:yaml.org,2002:str");
      return schema[identity.SCALAR];
    }
    function findScalarTagByTest({ atKey, directives, schema }, value, token, onError) {
      const tag = schema.tags.find((tag2) => (tag2.default === true || atKey && tag2.default === "key") && tag2.test?.test(value)) || schema[identity.SCALAR];
      if (schema.compat) {
        const compat = schema.compat.find((tag2) => tag2.default && tag2.test?.test(value)) ?? schema[identity.SCALAR];
        if (tag.tag !== compat.tag) {
          const ts = directives.tagString(tag.tag);
          const cs = directives.tagString(compat.tag);
          const msg = `Value may be parsed as either ${ts} or ${cs}`;
          onError(token, "TAG_RESOLVE_FAILED", msg, true);
        }
      }
      return tag;
    }
    exports.composeScalar = composeScalar;
  }
});

// node_modules/yaml/dist/compose/util-empty-scalar-position.js
var require_util_empty_scalar_position = __commonJS({
  "node_modules/yaml/dist/compose/util-empty-scalar-position.js"(exports) {
    "use strict";
    function emptyScalarPosition(offset, before, pos) {
      if (before) {
        pos ?? (pos = before.length);
        for (let i = pos - 1; i >= 0; --i) {
          let st = before[i];
          switch (st.type) {
            case "space":
            case "comment":
            case "newline":
              offset -= st.source.length;
              continue;
          }
          st = before[++i];
          while (st?.type === "space") {
            offset += st.source.length;
            st = before[++i];
          }
          break;
        }
      }
      return offset;
    }
    exports.emptyScalarPosition = emptyScalarPosition;
  }
});

// node_modules/yaml/dist/compose/compose-node.js
var require_compose_node = __commonJS({
  "node_modules/yaml/dist/compose/compose-node.js"(exports) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var composeCollection = require_compose_collection();
    var composeScalar = require_compose_scalar();
    var resolveEnd = require_resolve_end();
    var utilEmptyScalarPosition = require_util_empty_scalar_position();
    var CN = { composeNode, composeEmptyNode };
    function composeNode(ctx3, token, props, onError) {
      const atKey = ctx3.atKey;
      const { spaceBefore, comment, anchor, tag } = props;
      let node;
      let isSrcToken = true;
      switch (token.type) {
        case "alias":
          node = composeAlias(ctx3, token, onError);
          if (anchor || tag)
            onError(token, "ALIAS_PROPS", "An alias node must not specify any properties");
          break;
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "block-scalar":
          node = composeScalar.composeScalar(ctx3, token, tag, onError);
          if (anchor)
            node.anchor = anchor.source.substring(1);
          break;
        case "block-map":
        case "block-seq":
        case "flow-collection":
          try {
            node = composeCollection.composeCollection(CN, ctx3, token, props, onError);
            if (anchor)
              node.anchor = anchor.source.substring(1);
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            onError(token, "RESOURCE_EXHAUSTION", message);
          }
          break;
        default: {
          const message = token.type === "error" ? token.message : `Unsupported token (type: ${token.type})`;
          onError(token, "UNEXPECTED_TOKEN", message);
          isSrcToken = false;
        }
      }
      node ?? (node = composeEmptyNode(ctx3, token.offset, void 0, null, props, onError));
      if (anchor && node.anchor === "")
        onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
      if (atKey && ctx3.options.stringKeys && (!identity.isScalar(node) || typeof node.value !== "string" || node.tag && node.tag !== "tag:yaml.org,2002:str")) {
        const msg = "With stringKeys, all keys must be strings";
        onError(tag ?? token, "NON_STRING_KEY", msg);
      }
      if (spaceBefore)
        node.spaceBefore = true;
      if (comment) {
        if (token.type === "scalar" && token.source === "")
          node.comment = comment;
        else
          node.commentBefore = comment;
      }
      if (ctx3.options.keepSourceTokens && isSrcToken)
        node.srcToken = token;
      return node;
    }
    function composeEmptyNode(ctx3, offset, before, pos, { spaceBefore, comment, anchor, tag, end }, onError) {
      const token = {
        type: "scalar",
        offset: utilEmptyScalarPosition.emptyScalarPosition(offset, before, pos),
        indent: -1,
        source: ""
      };
      const node = composeScalar.composeScalar(ctx3, token, tag, onError);
      if (anchor) {
        node.anchor = anchor.source.substring(1);
        if (node.anchor === "")
          onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
      }
      if (spaceBefore)
        node.spaceBefore = true;
      if (comment) {
        node.comment = comment;
        node.range[2] = end;
      }
      return node;
    }
    function composeAlias({ options }, { offset, source, end }, onError) {
      const alias = new Alias.Alias(source.substring(1));
      if (alias.source === "")
        onError(offset, "BAD_ALIAS", "Alias cannot be an empty string");
      if (alias.source.endsWith(":"))
        onError(offset + source.length - 1, "BAD_ALIAS", "Alias ending in : is ambiguous", true);
      const valueEnd = offset + source.length;
      const re = resolveEnd.resolveEnd(end, valueEnd, options.strict, onError);
      alias.range = [offset, valueEnd, re.offset];
      if (re.comment)
        alias.comment = re.comment;
      return alias;
    }
    exports.composeEmptyNode = composeEmptyNode;
    exports.composeNode = composeNode;
  }
});

// node_modules/yaml/dist/compose/compose-doc.js
var require_compose_doc = __commonJS({
  "node_modules/yaml/dist/compose/compose-doc.js"(exports) {
    "use strict";
    var Document = require_Document();
    var composeNode = require_compose_node();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    function composeDoc(options, directives, { offset, start, value, end }, onError) {
      const opts = Object.assign({ _directives: directives }, options);
      const doc = new Document.Document(void 0, opts);
      const ctx3 = {
        atKey: false,
        atRoot: true,
        directives: doc.directives,
        options: doc.options,
        schema: doc.schema
      };
      const props = resolveProps.resolveProps(start, {
        indicator: "doc-start",
        next: value ?? end?.[0],
        offset,
        onError,
        parentIndent: 0,
        startOnNewline: true
      });
      if (props.found) {
        doc.directives.docStart = true;
        if (value && (value.type === "block-map" || value.type === "block-seq") && !props.hasNewline)
          onError(props.end, "MISSING_CHAR", "Block collection cannot start on same line with directives-end marker");
      }
      doc.contents = value ? composeNode.composeNode(ctx3, value, props, onError) : composeNode.composeEmptyNode(ctx3, props.end, start, null, props, onError);
      const contentEnd = doc.contents.range[2];
      const re = resolveEnd.resolveEnd(end, contentEnd, false, onError);
      if (re.comment)
        doc.comment = re.comment;
      doc.range = [offset, contentEnd, re.offset];
      return doc;
    }
    exports.composeDoc = composeDoc;
  }
});

// node_modules/yaml/dist/compose/composer.js
var require_composer = __commonJS({
  "node_modules/yaml/dist/compose/composer.js"(exports) {
    "use strict";
    var node_process = __require("process");
    var directives = require_directives();
    var Document = require_Document();
    var errors = require_errors();
    var identity = require_identity();
    var composeDoc = require_compose_doc();
    var resolveEnd = require_resolve_end();
    function getErrorPos(src) {
      if (typeof src === "number")
        return [src, src + 1];
      if (Array.isArray(src))
        return src.length === 2 ? src : [src[0], src[1]];
      const { offset, source } = src;
      return [offset, offset + (typeof source === "string" ? source.length : 1)];
    }
    function parsePrelude(prelude) {
      let comment = "";
      let atComment = false;
      let afterEmptyLine = false;
      for (let i = 0; i < prelude.length; ++i) {
        const source = prelude[i];
        switch (source[0]) {
          case "#":
            comment += (comment === "" ? "" : afterEmptyLine ? "\n\n" : "\n") + (source.substring(1) || " ");
            atComment = true;
            afterEmptyLine = false;
            break;
          case "%":
            if (prelude[i + 1]?.[0] !== "#")
              i += 1;
            atComment = false;
            break;
          default:
            if (!atComment)
              afterEmptyLine = true;
            atComment = false;
        }
      }
      return { comment, afterEmptyLine };
    }
    var Composer = class {
      constructor(options = {}) {
        this.doc = null;
        this.atDirectives = false;
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
        this.onError = (source, code, message, warning) => {
          const pos = getErrorPos(source);
          if (warning)
            this.warnings.push(new errors.YAMLWarning(pos, code, message));
          else
            this.errors.push(new errors.YAMLParseError(pos, code, message));
        };
        this.directives = new directives.Directives({ version: options.version || "1.2" });
        this.options = options;
      }
      decorate(doc, afterDoc) {
        const { comment, afterEmptyLine } = parsePrelude(this.prelude);
        if (comment) {
          const dc = doc.contents;
          if (afterDoc) {
            doc.comment = doc.comment ? `${doc.comment}
${comment}` : comment;
          } else if (afterEmptyLine || doc.directives.docStart || !dc) {
            doc.commentBefore = comment;
          } else if (identity.isCollection(dc) && !dc.flow && dc.items.length > 0) {
            let it = dc.items[0];
            if (identity.isPair(it))
              it = it.key;
            const cb = it.commentBefore;
            it.commentBefore = cb ? `${comment}
${cb}` : comment;
          } else {
            const cb = dc.commentBefore;
            dc.commentBefore = cb ? `${comment}
${cb}` : comment;
          }
        }
        if (afterDoc) {
          for (let i = 0; i < this.errors.length; ++i)
            doc.errors.push(this.errors[i]);
          for (let i = 0; i < this.warnings.length; ++i)
            doc.warnings.push(this.warnings[i]);
        } else {
          doc.errors = this.errors;
          doc.warnings = this.warnings;
        }
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
      }
      /**
       * Current stream status information.
       *
       * Mostly useful at the end of input for an empty stream.
       */
      streamInfo() {
        return {
          comment: parsePrelude(this.prelude).comment,
          directives: this.directives,
          errors: this.errors,
          warnings: this.warnings
        };
      }
      /**
       * Compose tokens into documents.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *compose(tokens, forceDoc = false, endOffset = -1) {
        for (const token of tokens)
          yield* this.next(token);
        yield* this.end(forceDoc, endOffset);
      }
      /** Advance the composer by one CST token. */
      *next(token) {
        if (node_process.env.LOG_STREAM)
          console.dir(token, { depth: null });
        switch (token.type) {
          case "directive":
            this.directives.add(token.source, (offset, message, warning) => {
              const pos = getErrorPos(token);
              pos[0] += offset;
              this.onError(pos, "BAD_DIRECTIVE", message, warning);
            });
            this.prelude.push(token.source);
            this.atDirectives = true;
            break;
          case "document": {
            const doc = composeDoc.composeDoc(this.options, this.directives, token, this.onError);
            if (this.atDirectives && !doc.directives.docStart)
              this.onError(token, "MISSING_CHAR", "Missing directives-end/doc-start indicator line");
            this.decorate(doc, false);
            if (this.doc)
              yield this.doc;
            this.doc = doc;
            this.atDirectives = false;
            break;
          }
          case "byte-order-mark":
          case "space":
            break;
          case "comment":
          case "newline":
            this.prelude.push(token.source);
            break;
          case "error": {
            const msg = token.source ? `${token.message}: ${JSON.stringify(token.source)}` : token.message;
            const error = new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg);
            if (this.atDirectives || !this.doc)
              this.errors.push(error);
            else
              this.doc.errors.push(error);
            break;
          }
          case "doc-end": {
            if (!this.doc) {
              const msg = "Unexpected doc-end without preceding document";
              this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg));
              break;
            }
            this.doc.directives.docEnd = true;
            const end = resolveEnd.resolveEnd(token.end, token.offset + token.source.length, this.doc.options.strict, this.onError);
            this.decorate(this.doc, true);
            if (end.comment) {
              const dc = this.doc.comment;
              this.doc.comment = dc ? `${dc}
${end.comment}` : end.comment;
            }
            this.doc.range[2] = end.offset;
            break;
          }
          default:
            this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", `Unsupported token ${token.type}`));
        }
      }
      /**
       * Call at end of input to yield any remaining document.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *end(forceDoc = false, endOffset = -1) {
        if (this.doc) {
          this.decorate(this.doc, true);
          yield this.doc;
          this.doc = null;
        } else if (forceDoc) {
          const opts = Object.assign({ _directives: this.directives }, this.options);
          const doc = new Document.Document(void 0, opts);
          if (this.atDirectives)
            this.onError(endOffset, "MISSING_CHAR", "Missing directives-end indicator line");
          doc.range = [0, endOffset, endOffset];
          this.decorate(doc, false);
          yield doc;
        }
      }
    };
    exports.Composer = Composer;
  }
});

// node_modules/yaml/dist/parse/cst-scalar.js
var require_cst_scalar = __commonJS({
  "node_modules/yaml/dist/parse/cst-scalar.js"(exports) {
    "use strict";
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    var errors = require_errors();
    var stringifyString = require_stringifyString();
    function resolveAsScalar(token, strict = true, onError) {
      if (token) {
        const _onError = (pos, code, message) => {
          const offset = typeof pos === "number" ? pos : Array.isArray(pos) ? pos[0] : pos.offset;
          if (onError)
            onError(offset, code, message);
          else
            throw new errors.YAMLParseError([offset, offset + 1], code, message);
        };
        switch (token.type) {
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return resolveFlowScalar.resolveFlowScalar(token, strict, _onError);
          case "block-scalar":
            return resolveBlockScalar.resolveBlockScalar({ options: { strict } }, token, _onError);
        }
      }
      return null;
    }
    function createScalarToken(value, context) {
      const { implicitKey = false, indent, inFlow = false, offset = -1, type = "PLAIN" } = context;
      const source = stringifyString.stringifyString({ type, value }, {
        implicitKey,
        indent: indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      const end = context.end ?? [
        { type: "newline", offset: -1, indent, source: "\n" }
      ];
      switch (source[0]) {
        case "|":
        case ">": {
          const he = source.indexOf("\n");
          const head = source.substring(0, he);
          const body = source.substring(he + 1) + "\n";
          const props = [
            { type: "block-scalar-header", offset, indent, source: head }
          ];
          if (!addEndtoBlockProps(props, end))
            props.push({ type: "newline", offset: -1, indent, source: "\n" });
          return { type: "block-scalar", offset, indent, props, source: body };
        }
        case '"':
          return { type: "double-quoted-scalar", offset, indent, source, end };
        case "'":
          return { type: "single-quoted-scalar", offset, indent, source, end };
        default:
          return { type: "scalar", offset, indent, source, end };
      }
    }
    function setScalarValue(token, value, context = {}) {
      let { afterKey = false, implicitKey = false, inFlow = false, type } = context;
      let indent = "indent" in token ? token.indent : null;
      if (afterKey && typeof indent === "number")
        indent += 2;
      if (!type)
        switch (token.type) {
          case "single-quoted-scalar":
            type = "QUOTE_SINGLE";
            break;
          case "double-quoted-scalar":
            type = "QUOTE_DOUBLE";
            break;
          case "block-scalar": {
            const header = token.props[0];
            if (header.type !== "block-scalar-header")
              throw new Error("Invalid block scalar header");
            type = header.source[0] === ">" ? "BLOCK_FOLDED" : "BLOCK_LITERAL";
            break;
          }
          default:
            type = "PLAIN";
        }
      const source = stringifyString.stringifyString({ type, value }, {
        implicitKey: implicitKey || indent === null,
        indent: indent !== null && indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      switch (source[0]) {
        case "|":
        case ">":
          setBlockScalarValue(token, source);
          break;
        case '"':
          setFlowScalarValue(token, source, "double-quoted-scalar");
          break;
        case "'":
          setFlowScalarValue(token, source, "single-quoted-scalar");
          break;
        default:
          setFlowScalarValue(token, source, "scalar");
      }
    }
    function setBlockScalarValue(token, source) {
      const he = source.indexOf("\n");
      const head = source.substring(0, he);
      const body = source.substring(he + 1) + "\n";
      if (token.type === "block-scalar") {
        const header = token.props[0];
        if (header.type !== "block-scalar-header")
          throw new Error("Invalid block scalar header");
        header.source = head;
        token.source = body;
      } else {
        const { offset } = token;
        const indent = "indent" in token ? token.indent : -1;
        const props = [
          { type: "block-scalar-header", offset, indent, source: head }
        ];
        if (!addEndtoBlockProps(props, "end" in token ? token.end : void 0))
          props.push({ type: "newline", offset: -1, indent, source: "\n" });
        for (const key of Object.keys(token))
          if (key !== "type" && key !== "offset")
            delete token[key];
        Object.assign(token, { type: "block-scalar", indent, props, source: body });
      }
    }
    function addEndtoBlockProps(props, end) {
      if (end)
        for (const st of end)
          switch (st.type) {
            case "space":
            case "comment":
              props.push(st);
              break;
            case "newline":
              props.push(st);
              return true;
          }
      return false;
    }
    function setFlowScalarValue(token, source, type) {
      switch (token.type) {
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          token.type = type;
          token.source = source;
          break;
        case "block-scalar": {
          const end = token.props.slice(1);
          let oa = source.length;
          if (token.props[0].type === "block-scalar-header")
            oa -= token.props[0].source.length;
          for (const tok of end)
            tok.offset += oa;
          delete token.props;
          Object.assign(token, { type, source, end });
          break;
        }
        case "block-map":
        case "block-seq": {
          const offset = token.offset + source.length;
          const nl = { type: "newline", offset, indent: token.indent, source: "\n" };
          delete token.items;
          Object.assign(token, { type, source, end: [nl] });
          break;
        }
        default: {
          const indent = "indent" in token ? token.indent : -1;
          const end = "end" in token && Array.isArray(token.end) ? token.end.filter((st) => st.type === "space" || st.type === "comment" || st.type === "newline") : [];
          for (const key of Object.keys(token))
            if (key !== "type" && key !== "offset")
              delete token[key];
          Object.assign(token, { type, indent, source, end });
        }
      }
    }
    exports.createScalarToken = createScalarToken;
    exports.resolveAsScalar = resolveAsScalar;
    exports.setScalarValue = setScalarValue;
  }
});

// node_modules/yaml/dist/parse/cst-stringify.js
var require_cst_stringify = __commonJS({
  "node_modules/yaml/dist/parse/cst-stringify.js"(exports) {
    "use strict";
    var stringify = (cst) => "type" in cst ? stringifyToken(cst) : stringifyItem(cst);
    function stringifyToken(token) {
      switch (token.type) {
        case "block-scalar": {
          let res = "";
          for (const tok of token.props)
            res += stringifyToken(tok);
          return res + token.source;
        }
        case "block-map":
        case "block-seq": {
          let res = "";
          for (const item of token.items)
            res += stringifyItem(item);
          return res;
        }
        case "flow-collection": {
          let res = token.start.source;
          for (const item of token.items)
            res += stringifyItem(item);
          for (const st of token.end)
            res += st.source;
          return res;
        }
        case "document": {
          let res = stringifyItem(token);
          if (token.end)
            for (const st of token.end)
              res += st.source;
          return res;
        }
        default: {
          let res = token.source;
          if ("end" in token && token.end)
            for (const st of token.end)
              res += st.source;
          return res;
        }
      }
    }
    function stringifyItem({ start, key, sep, value }) {
      let res = "";
      for (const st of start)
        res += st.source;
      if (key)
        res += stringifyToken(key);
      if (sep)
        for (const st of sep)
          res += st.source;
      if (value)
        res += stringifyToken(value);
      return res;
    }
    exports.stringify = stringify;
  }
});

// node_modules/yaml/dist/parse/cst-visit.js
var require_cst_visit = __commonJS({
  "node_modules/yaml/dist/parse/cst-visit.js"(exports) {
    "use strict";
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove item");
    function visit(cst, visitor) {
      if ("type" in cst && cst.type === "document")
        cst = { start: cst.start, value: cst.value };
      _visit(Object.freeze([]), cst, visitor);
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP;
    visit.REMOVE = REMOVE;
    visit.itemAtPath = (cst, path) => {
      let item = cst;
      for (const [field, index] of path) {
        const tok = item?.[field];
        if (tok && "items" in tok) {
          item = tok.items[index];
        } else
          return void 0;
      }
      return item;
    };
    visit.parentCollection = (cst, path) => {
      const parent = visit.itemAtPath(cst, path.slice(0, -1));
      const field = path[path.length - 1][0];
      const coll = parent?.[field];
      if (coll && "items" in coll)
        return coll;
      throw new Error("Parent collection not found");
    };
    function _visit(path, item, visitor) {
      let ctrl = visitor(item, path);
      if (typeof ctrl === "symbol")
        return ctrl;
      for (const field of ["key", "value"]) {
        const token = item[field];
        if (token && "items" in token) {
          for (let i = 0; i < token.items.length; ++i) {
            const ci = _visit(Object.freeze(path.concat([[field, i]])), token.items[i], visitor);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              token.items.splice(i, 1);
              i -= 1;
            }
          }
          if (typeof ctrl === "function" && field === "key")
            ctrl = ctrl(item, path);
        }
      }
      return typeof ctrl === "function" ? ctrl(item, path) : ctrl;
    }
    exports.visit = visit;
  }
});

// node_modules/yaml/dist/parse/cst.js
var require_cst = __commonJS({
  "node_modules/yaml/dist/parse/cst.js"(exports) {
    "use strict";
    var cstScalar = require_cst_scalar();
    var cstStringify = require_cst_stringify();
    var cstVisit = require_cst_visit();
    var BOM = "\uFEFF";
    var DOCUMENT = "";
    var FLOW_END = "";
    var SCALAR = "";
    var isCollection = (token) => !!token && "items" in token;
    var isScalar = (token) => !!token && (token.type === "scalar" || token.type === "single-quoted-scalar" || token.type === "double-quoted-scalar" || token.type === "block-scalar");
    function prettyToken(token) {
      switch (token) {
        case BOM:
          return "<BOM>";
        case DOCUMENT:
          return "<DOC>";
        case FLOW_END:
          return "<FLOW_END>";
        case SCALAR:
          return "<SCALAR>";
        default:
          return JSON.stringify(token);
      }
    }
    function tokenType(source) {
      switch (source) {
        case BOM:
          return "byte-order-mark";
        case DOCUMENT:
          return "doc-mode";
        case FLOW_END:
          return "flow-error-end";
        case SCALAR:
          return "scalar";
        case "---":
          return "doc-start";
        case "...":
          return "doc-end";
        case "":
        case "\n":
        case "\r\n":
          return "newline";
        case "-":
          return "seq-item-ind";
        case "?":
          return "explicit-key-ind";
        case ":":
          return "map-value-ind";
        case "{":
          return "flow-map-start";
        case "}":
          return "flow-map-end";
        case "[":
          return "flow-seq-start";
        case "]":
          return "flow-seq-end";
        case ",":
          return "comma";
      }
      switch (source[0]) {
        case " ":
        case "	":
          return "space";
        case "#":
          return "comment";
        case "%":
          return "directive-line";
        case "*":
          return "alias";
        case "&":
          return "anchor";
        case "!":
          return "tag";
        case "'":
          return "single-quoted-scalar";
        case '"':
          return "double-quoted-scalar";
        case "|":
        case ">":
          return "block-scalar-header";
      }
      return null;
    }
    exports.createScalarToken = cstScalar.createScalarToken;
    exports.resolveAsScalar = cstScalar.resolveAsScalar;
    exports.setScalarValue = cstScalar.setScalarValue;
    exports.stringify = cstStringify.stringify;
    exports.visit = cstVisit.visit;
    exports.BOM = BOM;
    exports.DOCUMENT = DOCUMENT;
    exports.FLOW_END = FLOW_END;
    exports.SCALAR = SCALAR;
    exports.isCollection = isCollection;
    exports.isScalar = isScalar;
    exports.prettyToken = prettyToken;
    exports.tokenType = tokenType;
  }
});

// node_modules/yaml/dist/parse/lexer.js
var require_lexer = __commonJS({
  "node_modules/yaml/dist/parse/lexer.js"(exports) {
    "use strict";
    var cst = require_cst();
    function isEmpty(ch) {
      switch (ch) {
        case void 0:
        case " ":
        case "\n":
        case "\r":
        case "	":
          return true;
        default:
          return false;
      }
    }
    var hexDigits = new Set("0123456789ABCDEFabcdef");
    var tagChars = new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()");
    var flowIndicatorChars = new Set(",[]{}");
    var invalidAnchorChars = new Set(" ,[]{}\n\r	");
    var isNotAnchorChar = (ch) => !ch || invalidAnchorChars.has(ch);
    var Lexer = class {
      constructor() {
        this.atEnd = false;
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        this.buffer = "";
        this.flowKey = false;
        this.flowLevel = 0;
        this.indentNext = 0;
        this.indentValue = 0;
        this.lineEndPos = null;
        this.next = null;
        this.pos = 0;
      }
      /**
       * Generate YAML tokens from the `source` string. If `incomplete`,
       * a part of the last line may be left as a buffer for the next call.
       *
       * @returns A generator of lexical tokens
       */
      *lex(source, incomplete = false) {
        if (source) {
          if (typeof source !== "string")
            throw TypeError("source is not a string");
          this.buffer = this.buffer ? this.buffer + source : source;
          this.lineEndPos = null;
        }
        this.atEnd = !incomplete;
        let next = this.next ?? "stream";
        while (next && (incomplete || this.hasChars(1)))
          next = yield* this.parseNext(next);
      }
      atLineEnd() {
        let i = this.pos;
        let ch = this.buffer[i];
        while (ch === " " || ch === "	")
          ch = this.buffer[++i];
        if (!ch || ch === "#" || ch === "\n")
          return true;
        if (ch === "\r")
          return this.buffer[i + 1] === "\n";
        return false;
      }
      charAt(n) {
        return this.buffer[this.pos + n];
      }
      continueScalar(offset) {
        let ch = this.buffer[offset];
        if (this.indentNext > 0) {
          let indent = 0;
          while (ch === " ")
            ch = this.buffer[++indent + offset];
          if (ch === "\r") {
            const next = this.buffer[indent + offset + 1];
            if (next === "\n" || !next && !this.atEnd)
              return offset + indent + 1;
          }
          return ch === "\n" || indent >= this.indentNext || !ch && !this.atEnd ? offset + indent : -1;
        }
        if (ch === "-" || ch === ".") {
          const dt = this.buffer.substr(offset, 3);
          if ((dt === "---" || dt === "...") && isEmpty(this.buffer[offset + 3]))
            return -1;
        }
        return offset;
      }
      getLine() {
        let end = this.lineEndPos;
        if (typeof end !== "number" || end !== -1 && end < this.pos) {
          end = this.buffer.indexOf("\n", this.pos);
          this.lineEndPos = end;
        }
        if (end === -1)
          return this.atEnd ? this.buffer.substring(this.pos) : null;
        if (this.buffer[end - 1] === "\r")
          end -= 1;
        return this.buffer.substring(this.pos, end);
      }
      hasChars(n) {
        return this.pos + n <= this.buffer.length;
      }
      setNext(state) {
        this.buffer = this.buffer.substring(this.pos);
        this.pos = 0;
        this.lineEndPos = null;
        this.next = state;
        return null;
      }
      peek(n) {
        return this.buffer.substr(this.pos, n);
      }
      *parseNext(next) {
        switch (next) {
          case "stream":
            return yield* this.parseStream();
          case "line-start":
            return yield* this.parseLineStart();
          case "block-start":
            return yield* this.parseBlockStart();
          case "doc":
            return yield* this.parseDocument();
          case "flow":
            return yield* this.parseFlowCollection();
          case "quoted-scalar":
            return yield* this.parseQuotedScalar();
          case "block-scalar":
            return yield* this.parseBlockScalar();
          case "plain-scalar":
            return yield* this.parsePlainScalar();
        }
      }
      *parseStream() {
        let line = this.getLine();
        if (line === null)
          return this.setNext("stream");
        if (line[0] === cst.BOM) {
          yield* this.pushCount(1);
          line = line.substring(1);
        }
        if (line[0] === "%") {
          let dirEnd = line.length;
          let cs = line.indexOf("#");
          while (cs !== -1) {
            const ch = line[cs - 1];
            if (ch === " " || ch === "	") {
              dirEnd = cs - 1;
              break;
            } else {
              cs = line.indexOf("#", cs + 1);
            }
          }
          while (true) {
            const ch = line[dirEnd - 1];
            if (ch === " " || ch === "	")
              dirEnd -= 1;
            else
              break;
          }
          const n = (yield* this.pushCount(dirEnd)) + (yield* this.pushSpaces(true));
          yield* this.pushCount(line.length - n);
          this.pushNewline();
          return "stream";
        }
        if (this.atLineEnd()) {
          const sp = yield* this.pushSpaces(true);
          yield* this.pushCount(line.length - sp);
          yield* this.pushNewline();
          return "stream";
        }
        yield cst.DOCUMENT;
        return yield* this.parseLineStart();
      }
      *parseLineStart() {
        const ch = this.charAt(0);
        if (!ch && !this.atEnd)
          return this.setNext("line-start");
        if (ch === "-" || ch === ".") {
          if (!this.atEnd && !this.hasChars(4))
            return this.setNext("line-start");
          const s = this.peek(3);
          if ((s === "---" || s === "...") && isEmpty(this.charAt(3))) {
            yield* this.pushCount(3);
            this.indentValue = 0;
            this.indentNext = 0;
            return s === "---" ? "doc" : "stream";
          }
        }
        this.indentValue = yield* this.pushSpaces(false);
        if (this.indentNext > this.indentValue && !isEmpty(this.charAt(1)))
          this.indentNext = this.indentValue;
        return yield* this.parseBlockStart();
      }
      *parseBlockStart() {
        const [ch0, ch1] = this.peek(2);
        if (!ch1 && !this.atEnd)
          return this.setNext("block-start");
        if ((ch0 === "-" || ch0 === "?" || ch0 === ":") && isEmpty(ch1)) {
          const n = (yield* this.pushCount(1)) + (yield* this.pushSpaces(true));
          this.indentNext = this.indentValue + 1;
          this.indentValue += n;
          return "block-start";
        }
        return "doc";
      }
      *parseDocument() {
        yield* this.pushSpaces(true);
        const line = this.getLine();
        if (line === null)
          return this.setNext("doc");
        let n = yield* this.pushIndicators();
        switch (line[n]) {
          case "#":
            yield* this.pushCount(line.length - n);
          // fallthrough
          case void 0:
            yield* this.pushNewline();
            return yield* this.parseLineStart();
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel = 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            return "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "doc";
          case '"':
          case "'":
            return yield* this.parseQuotedScalar();
          case "|":
          case ">":
            n += yield* this.parseBlockScalarHeader();
            n += yield* this.pushSpaces(true);
            yield* this.pushCount(line.length - n);
            yield* this.pushNewline();
            return yield* this.parseBlockScalar();
          default:
            return yield* this.parsePlainScalar();
        }
      }
      *parseFlowCollection() {
        let nl, sp;
        let indent = -1;
        do {
          nl = yield* this.pushNewline();
          if (nl > 0) {
            sp = yield* this.pushSpaces(false);
            this.indentValue = indent = sp;
          } else {
            sp = 0;
          }
          sp += yield* this.pushSpaces(true);
        } while (nl + sp > 0);
        const line = this.getLine();
        if (line === null)
          return this.setNext("flow");
        if (indent !== -1 && indent < this.indentNext && line[0] !== "#" || indent === 0 && (line.startsWith("---") || line.startsWith("...")) && isEmpty(line[3])) {
          const atFlowEndMarker = indent === this.indentNext - 1 && this.flowLevel === 1 && (line[0] === "]" || line[0] === "}");
          if (!atFlowEndMarker) {
            this.flowLevel = 0;
            yield cst.FLOW_END;
            return yield* this.parseLineStart();
          }
        }
        let n = 0;
        while (line[n] === ",") {
          n += yield* this.pushCount(1);
          n += yield* this.pushSpaces(true);
          this.flowKey = false;
        }
        n += yield* this.pushIndicators();
        switch (line[n]) {
          case void 0:
            return "flow";
          case "#":
            yield* this.pushCount(line.length - n);
            return "flow";
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel += 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            this.flowKey = true;
            this.flowLevel -= 1;
            return this.flowLevel ? "flow" : "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "flow";
          case '"':
          case "'":
            this.flowKey = true;
            return yield* this.parseQuotedScalar();
          case ":": {
            const next = this.charAt(1);
            if (this.flowKey || isEmpty(next) || next === ",") {
              this.flowKey = false;
              yield* this.pushCount(1);
              yield* this.pushSpaces(true);
              return "flow";
            }
          }
          // fallthrough
          default:
            this.flowKey = false;
            return yield* this.parsePlainScalar();
        }
      }
      *parseQuotedScalar() {
        const quote = this.charAt(0);
        let end = this.buffer.indexOf(quote, this.pos + 1);
        if (quote === "'") {
          while (end !== -1 && this.buffer[end + 1] === "'")
            end = this.buffer.indexOf("'", end + 2);
        } else {
          while (end !== -1) {
            let n = 0;
            while (this.buffer[end - 1 - n] === "\\")
              n += 1;
            if (n % 2 === 0)
              break;
            end = this.buffer.indexOf('"', end + 1);
          }
        }
        const qb = this.buffer.substring(0, end);
        let nl = qb.indexOf("\n", this.pos);
        if (nl !== -1) {
          while (nl !== -1) {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = qb.indexOf("\n", cs);
          }
          if (nl !== -1) {
            end = nl - (qb[nl - 1] === "\r" ? 2 : 1);
          }
        }
        if (end === -1) {
          if (!this.atEnd)
            return this.setNext("quoted-scalar");
          end = this.buffer.length;
        }
        yield* this.pushToIndex(end + 1, false);
        return this.flowLevel ? "flow" : "doc";
      }
      *parseBlockScalarHeader() {
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        let i = this.pos;
        while (true) {
          const ch = this.buffer[++i];
          if (ch === "+")
            this.blockScalarKeep = true;
          else if (ch > "0" && ch <= "9")
            this.blockScalarIndent = Number(ch) - 1;
          else if (ch !== "-")
            break;
        }
        return yield* this.pushUntil((ch) => isEmpty(ch) || ch === "#");
      }
      *parseBlockScalar() {
        let nl = this.pos - 1;
        let indent = 0;
        let ch;
        loop: for (let i2 = this.pos; ch = this.buffer[i2]; ++i2) {
          switch (ch) {
            case " ":
              indent += 1;
              break;
            case "\n":
              nl = i2;
              indent = 0;
              break;
            case "\r": {
              const next = this.buffer[i2 + 1];
              if (!next && !this.atEnd)
                return this.setNext("block-scalar");
              if (next === "\n")
                break;
            }
            // fallthrough
            default:
              break loop;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("block-scalar");
        if (indent >= this.indentNext) {
          if (this.blockScalarIndent === -1)
            this.indentNext = indent;
          else {
            this.indentNext = this.blockScalarIndent + (this.indentNext === 0 ? 1 : this.indentNext);
          }
          do {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = this.buffer.indexOf("\n", cs);
          } while (nl !== -1);
          if (nl === -1) {
            if (!this.atEnd)
              return this.setNext("block-scalar");
            nl = this.buffer.length;
          }
        }
        let i = nl + 1;
        ch = this.buffer[i];
        while (ch === " ")
          ch = this.buffer[++i];
        if (ch === "	") {
          while (ch === "	" || ch === " " || ch === "\r" || ch === "\n")
            ch = this.buffer[++i];
          nl = i - 1;
        } else if (!this.blockScalarKeep) {
          do {
            let i2 = nl - 1;
            let ch2 = this.buffer[i2];
            if (ch2 === "\r")
              ch2 = this.buffer[--i2];
            const lastChar = i2;
            while (ch2 === " ")
              ch2 = this.buffer[--i2];
            if (ch2 === "\n" && i2 >= this.pos && i2 + 1 + indent > lastChar)
              nl = i2;
            else
              break;
          } while (true);
        }
        yield cst.SCALAR;
        yield* this.pushToIndex(nl + 1, true);
        return yield* this.parseLineStart();
      }
      *parsePlainScalar() {
        const inFlow = this.flowLevel > 0;
        let end = this.pos - 1;
        let i = this.pos - 1;
        let ch;
        while (ch = this.buffer[++i]) {
          if (ch === ":") {
            const next = this.buffer[i + 1];
            if (isEmpty(next) || inFlow && flowIndicatorChars.has(next))
              break;
            end = i;
          } else if (isEmpty(ch)) {
            let next = this.buffer[i + 1];
            if (ch === "\r") {
              if (next === "\n") {
                i += 1;
                ch = "\n";
                next = this.buffer[i + 1];
              } else
                end = i;
            }
            if (next === "#" || inFlow && flowIndicatorChars.has(next))
              break;
            if (ch === "\n") {
              const cs = this.continueScalar(i + 1);
              if (cs === -1)
                break;
              i = Math.max(i, cs - 2);
            }
          } else {
            if (inFlow && flowIndicatorChars.has(ch))
              break;
            end = i;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("plain-scalar");
        yield cst.SCALAR;
        yield* this.pushToIndex(end + 1, true);
        return inFlow ? "flow" : "doc";
      }
      *pushCount(n) {
        if (n > 0) {
          yield this.buffer.substr(this.pos, n);
          this.pos += n;
          return n;
        }
        return 0;
      }
      *pushToIndex(i, allowEmpty) {
        const s = this.buffer.slice(this.pos, i);
        if (s) {
          yield s;
          this.pos += s.length;
          return s.length;
        } else if (allowEmpty)
          yield "";
        return 0;
      }
      *pushIndicators() {
        let n = 0;
        loop: while (true) {
          switch (this.charAt(0)) {
            case "!":
              n += yield* this.pushTag();
              n += yield* this.pushSpaces(true);
              continue loop;
            case "&":
              n += yield* this.pushUntil(isNotAnchorChar);
              n += yield* this.pushSpaces(true);
              continue loop;
            case "-":
            // this is an error
            case "?":
            // this is an error outside flow collections
            case ":": {
              const inFlow = this.flowLevel > 0;
              const ch1 = this.charAt(1);
              if (isEmpty(ch1) || inFlow && flowIndicatorChars.has(ch1)) {
                if (!inFlow)
                  this.indentNext = this.indentValue + 1;
                else if (this.flowKey)
                  this.flowKey = false;
                n += yield* this.pushCount(1);
                n += yield* this.pushSpaces(true);
                continue loop;
              }
            }
          }
          break loop;
        }
        return n;
      }
      *pushTag() {
        if (this.charAt(1) === "<") {
          let i = this.pos + 2;
          let ch = this.buffer[i];
          while (!isEmpty(ch) && ch !== ">")
            ch = this.buffer[++i];
          return yield* this.pushToIndex(ch === ">" ? i + 1 : i, false);
        } else {
          let i = this.pos + 1;
          let ch = this.buffer[i];
          while (ch) {
            if (tagChars.has(ch))
              ch = this.buffer[++i];
            else if (ch === "%" && hexDigits.has(this.buffer[i + 1]) && hexDigits.has(this.buffer[i + 2])) {
              ch = this.buffer[i += 3];
            } else
              break;
          }
          return yield* this.pushToIndex(i, false);
        }
      }
      *pushNewline() {
        const ch = this.buffer[this.pos];
        if (ch === "\n")
          return yield* this.pushCount(1);
        else if (ch === "\r" && this.charAt(1) === "\n")
          return yield* this.pushCount(2);
        else
          return 0;
      }
      *pushSpaces(allowTabs) {
        let i = this.pos - 1;
        let ch;
        do {
          ch = this.buffer[++i];
        } while (ch === " " || allowTabs && ch === "	");
        const n = i - this.pos;
        if (n > 0) {
          yield this.buffer.substr(this.pos, n);
          this.pos = i;
        }
        return n;
      }
      *pushUntil(test) {
        let i = this.pos;
        let ch = this.buffer[i];
        while (!test(ch))
          ch = this.buffer[++i];
        return yield* this.pushToIndex(i, false);
      }
    };
    exports.Lexer = Lexer;
  }
});

// node_modules/yaml/dist/parse/line-counter.js
var require_line_counter = __commonJS({
  "node_modules/yaml/dist/parse/line-counter.js"(exports) {
    "use strict";
    var LineCounter = class {
      constructor() {
        this.lineStarts = [];
        this.addNewLine = (offset) => this.lineStarts.push(offset);
        this.linePos = (offset) => {
          let low = 0;
          let high = this.lineStarts.length;
          while (low < high) {
            const mid = low + high >> 1;
            if (this.lineStarts[mid] < offset)
              low = mid + 1;
            else
              high = mid;
          }
          if (this.lineStarts[low] === offset)
            return { line: low + 1, col: 1 };
          if (low === 0)
            return { line: 0, col: offset };
          const start = this.lineStarts[low - 1];
          return { line: low, col: offset - start + 1 };
        };
      }
    };
    exports.LineCounter = LineCounter;
  }
});

// node_modules/yaml/dist/parse/parser.js
var require_parser = __commonJS({
  "node_modules/yaml/dist/parse/parser.js"(exports) {
    "use strict";
    var node_process = __require("process");
    var cst = require_cst();
    var lexer = require_lexer();
    function includesToken(list, type) {
      for (let i = 0; i < list.length; ++i)
        if (list[i].type === type)
          return true;
      return false;
    }
    function findNonEmptyIndex(list) {
      for (let i = 0; i < list.length; ++i) {
        switch (list[i].type) {
          case "space":
          case "comment":
          case "newline":
            break;
          default:
            return i;
        }
      }
      return -1;
    }
    function isFlowToken(token) {
      switch (token?.type) {
        case "alias":
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "flow-collection":
          return true;
        default:
          return false;
      }
    }
    function getPrevProps(parent) {
      switch (parent.type) {
        case "document":
          return parent.start;
        case "block-map": {
          const it = parent.items[parent.items.length - 1];
          return it.sep ?? it.start;
        }
        case "block-seq":
          return parent.items[parent.items.length - 1].start;
        /* istanbul ignore next should not happen */
        default:
          return [];
      }
    }
    function getFirstKeyStartProps(prev) {
      if (prev.length === 0)
        return [];
      let i = prev.length;
      loop: while (--i >= 0) {
        switch (prev[i].type) {
          case "doc-start":
          case "explicit-key-ind":
          case "map-value-ind":
          case "seq-item-ind":
          case "newline":
            break loop;
        }
      }
      while (prev[++i]?.type === "space") {
      }
      return prev.splice(i, prev.length);
    }
    function arrayPushArray(target, source) {
      if (source.length < 1e5)
        Array.prototype.push.apply(target, source);
      else
        for (let i = 0; i < source.length; ++i)
          target.push(source[i]);
    }
    function fixFlowSeqItems(fc) {
      if (fc.start.type === "flow-seq-start") {
        for (const it of fc.items) {
          if (it.sep && !it.value && !includesToken(it.start, "explicit-key-ind") && !includesToken(it.sep, "map-value-ind")) {
            if (it.key)
              it.value = it.key;
            delete it.key;
            if (isFlowToken(it.value)) {
              if (it.value.end)
                arrayPushArray(it.value.end, it.sep);
              else
                it.value.end = it.sep;
            } else
              arrayPushArray(it.start, it.sep);
            delete it.sep;
          }
        }
      }
    }
    var Parser = class {
      /**
       * @param onNewLine - If defined, called separately with the start position of
       *   each new line (in `parse()`, including the start of input).
       */
      constructor(onNewLine) {
        this.atNewLine = true;
        this.atScalar = false;
        this.indent = 0;
        this.offset = 0;
        this.onKeyLine = false;
        this.stack = [];
        this.source = "";
        this.type = "";
        this.lexer = new lexer.Lexer();
        this.onNewLine = onNewLine;
      }
      /**
       * Parse `source` as a YAML stream.
       * If `incomplete`, a part of the last line may be left as a buffer for the next call.
       *
       * Errors are not thrown, but yielded as `{ type: 'error', message }` tokens.
       *
       * @returns A generator of tokens representing each directive, document, and other structure.
       */
      *parse(source, incomplete = false) {
        if (this.onNewLine && this.offset === 0)
          this.onNewLine(0);
        for (const lexeme of this.lexer.lex(source, incomplete))
          yield* this.next(lexeme);
        if (!incomplete)
          yield* this.end();
      }
      /**
       * Advance the parser by the `source` of one lexical token.
       */
      *next(source) {
        this.source = source;
        if (node_process.env.LOG_TOKENS)
          console.log("|", cst.prettyToken(source));
        if (this.atScalar) {
          this.atScalar = false;
          yield* this.step();
          this.offset += source.length;
          return;
        }
        const type = cst.tokenType(source);
        if (!type) {
          const message = `Not a YAML token: ${source}`;
          yield* this.pop({ type: "error", offset: this.offset, message, source });
          this.offset += source.length;
        } else if (type === "scalar") {
          this.atNewLine = false;
          this.atScalar = true;
          this.type = "scalar";
        } else {
          this.type = type;
          yield* this.step();
          switch (type) {
            case "newline":
              this.atNewLine = true;
              this.indent = 0;
              if (this.onNewLine)
                this.onNewLine(this.offset + source.length);
              break;
            case "space":
              if (this.atNewLine && source[0] === " ")
                this.indent += source.length;
              break;
            case "explicit-key-ind":
            case "map-value-ind":
            case "seq-item-ind":
              if (this.atNewLine)
                this.indent += source.length;
              break;
            case "doc-mode":
            case "flow-error-end":
              return;
            default:
              this.atNewLine = false;
          }
          this.offset += source.length;
        }
      }
      /** Call at end of input to push out any remaining constructions */
      *end() {
        while (this.stack.length > 0)
          yield* this.pop();
      }
      get sourceToken() {
        const st = {
          type: this.type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
        return st;
      }
      *step() {
        const top = this.peek(1);
        if (this.type === "doc-end" && top?.type !== "doc-end") {
          while (this.stack.length > 0)
            yield* this.pop();
          this.stack.push({
            type: "doc-end",
            offset: this.offset,
            source: this.source
          });
          return;
        }
        if (!top)
          return yield* this.stream();
        switch (top.type) {
          case "document":
            return yield* this.document(top);
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return yield* this.scalar(top);
          case "block-scalar":
            return yield* this.blockScalar(top);
          case "block-map":
            return yield* this.blockMap(top);
          case "block-seq":
            return yield* this.blockSequence(top);
          case "flow-collection":
            return yield* this.flowCollection(top);
          case "doc-end":
            return yield* this.documentEnd(top);
        }
        yield* this.pop();
      }
      peek(n) {
        return this.stack[this.stack.length - n];
      }
      *pop(error) {
        const token = error ?? this.stack.pop();
        if (!token) {
          const message = "Tried to pop an empty stack";
          yield { type: "error", offset: this.offset, source: "", message };
        } else if (this.stack.length === 0) {
          yield token;
        } else {
          const top = this.peek(1);
          if (token.type === "block-scalar") {
            token.indent = "indent" in top ? top.indent : 0;
          } else if (token.type === "flow-collection" && top.type === "document") {
            token.indent = 0;
          }
          if (token.type === "flow-collection")
            fixFlowSeqItems(token);
          switch (top.type) {
            case "document":
              top.value = token;
              break;
            case "block-scalar":
              top.props.push(token);
              break;
            case "block-map": {
              const it = top.items[top.items.length - 1];
              if (it.value) {
                top.items.push({ start: [], key: token, sep: [] });
                this.onKeyLine = true;
                return;
              } else if (it.sep) {
                it.value = token;
              } else {
                Object.assign(it, { key: token, sep: [] });
                this.onKeyLine = !it.explicitKey;
                return;
              }
              break;
            }
            case "block-seq": {
              const it = top.items[top.items.length - 1];
              if (it.value)
                top.items.push({ start: [], value: token });
              else
                it.value = token;
              break;
            }
            case "flow-collection": {
              const it = top.items[top.items.length - 1];
              if (!it || it.value)
                top.items.push({ start: [], key: token, sep: [] });
              else if (it.sep)
                it.value = token;
              else
                Object.assign(it, { key: token, sep: [] });
              return;
            }
            /* istanbul ignore next should not happen */
            default:
              yield* this.pop();
              yield* this.pop(token);
          }
          if ((top.type === "document" || top.type === "block-map" || top.type === "block-seq") && (token.type === "block-map" || token.type === "block-seq")) {
            const last = token.items[token.items.length - 1];
            if (last && !last.sep && !last.value && last.start.length > 0 && findNonEmptyIndex(last.start) === -1 && (token.indent === 0 || last.start.every((st) => st.type !== "comment" || st.indent < token.indent))) {
              if (top.type === "document")
                top.end = last.start;
              else
                top.items.push({ start: last.start });
              token.items.splice(-1, 1);
            }
          }
        }
      }
      *stream() {
        switch (this.type) {
          case "directive-line":
            yield { type: "directive", offset: this.offset, source: this.source };
            return;
          case "byte-order-mark":
          case "space":
          case "comment":
          case "newline":
            yield this.sourceToken;
            return;
          case "doc-mode":
          case "doc-start": {
            const doc = {
              type: "document",
              offset: this.offset,
              start: []
            };
            if (this.type === "doc-start")
              doc.start.push(this.sourceToken);
            this.stack.push(doc);
            return;
          }
        }
        yield {
          type: "error",
          offset: this.offset,
          message: `Unexpected ${this.type} token in YAML stream`,
          source: this.source
        };
      }
      *document(doc) {
        if (doc.value)
          return yield* this.lineEnd(doc);
        switch (this.type) {
          case "doc-start": {
            if (findNonEmptyIndex(doc.start) !== -1) {
              yield* this.pop();
              yield* this.step();
            } else
              doc.start.push(this.sourceToken);
            return;
          }
          case "anchor":
          case "tag":
          case "space":
          case "comment":
          case "newline":
            doc.start.push(this.sourceToken);
            return;
        }
        const bv = this.startBlockValue(doc);
        if (bv)
          this.stack.push(bv);
        else {
          yield {
            type: "error",
            offset: this.offset,
            message: `Unexpected ${this.type} token in YAML document`,
            source: this.source
          };
        }
      }
      *scalar(scalar) {
        if (this.type === "map-value-ind") {
          const prev = getPrevProps(this.peek(2));
          const start = getFirstKeyStartProps(prev);
          let sep;
          if (scalar.end) {
            sep = scalar.end;
            sep.push(this.sourceToken);
            delete scalar.end;
          } else
            sep = [this.sourceToken];
          const map = {
            type: "block-map",
            offset: scalar.offset,
            indent: scalar.indent,
            items: [{ start, key: scalar, sep }]
          };
          this.onKeyLine = true;
          this.stack[this.stack.length - 1] = map;
        } else
          yield* this.lineEnd(scalar);
      }
      *blockScalar(scalar) {
        switch (this.type) {
          case "space":
          case "comment":
          case "newline":
            scalar.props.push(this.sourceToken);
            return;
          case "scalar":
            scalar.source = this.source;
            this.atNewLine = true;
            this.indent = 0;
            if (this.onNewLine) {
              let nl = this.source.indexOf("\n") + 1;
              while (nl !== 0) {
                this.onNewLine(this.offset + nl);
                nl = this.source.indexOf("\n", nl) + 1;
              }
            }
            yield* this.pop();
            break;
          /* istanbul ignore next should not happen */
          default:
            yield* this.pop();
            yield* this.step();
        }
      }
      *blockMap(map) {
        const it = map.items[map.items.length - 1];
        switch (this.type) {
          case "newline":
            this.onKeyLine = false;
            if (it.value) {
              const end = "end" in it.value ? it.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                map.items.push({ start: [this.sourceToken] });
            } else if (it.sep) {
              it.sep.push(this.sourceToken);
            } else {
              it.start.push(this.sourceToken);
            }
            return;
          case "space":
          case "comment":
            if (it.value) {
              map.items.push({ start: [this.sourceToken] });
            } else if (it.sep) {
              it.sep.push(this.sourceToken);
            } else {
              if (this.atIndentedComment(it.start, map.indent)) {
                const prev = map.items[map.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start);
                  end.push(this.sourceToken);
                  map.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
        }
        if (this.indent >= map.indent) {
          const atMapIndent = !this.onKeyLine && this.indent === map.indent;
          const atNextItem = atMapIndent && (it.sep || it.explicitKey) && this.type !== "seq-item-ind";
          let start = [];
          if (atNextItem && it.sep && !it.value) {
            const nl = [];
            for (let i = 0; i < it.sep.length; ++i) {
              const st = it.sep[i];
              switch (st.type) {
                case "newline":
                  nl.push(i);
                  break;
                case "space":
                  break;
                case "comment":
                  if (st.indent > map.indent)
                    nl.length = 0;
                  break;
                default:
                  nl.length = 0;
              }
            }
            if (nl.length >= 2)
              start = it.sep.splice(nl[1]);
          }
          switch (this.type) {
            case "anchor":
            case "tag":
              if (atNextItem || it.value) {
                start.push(this.sourceToken);
                map.items.push({ start });
                this.onKeyLine = true;
              } else if (it.sep) {
                it.sep.push(this.sourceToken);
              } else {
                it.start.push(this.sourceToken);
              }
              return;
            case "explicit-key-ind":
              if (!it.sep && !it.explicitKey) {
                it.start.push(this.sourceToken);
                it.explicitKey = true;
              } else if (atNextItem || it.value) {
                start.push(this.sourceToken);
                map.items.push({ start, explicitKey: true });
              } else {
                this.stack.push({
                  type: "block-map",
                  offset: this.offset,
                  indent: this.indent,
                  items: [{ start: [this.sourceToken], explicitKey: true }]
                });
              }
              this.onKeyLine = true;
              return;
            case "map-value-ind":
              if (it.explicitKey) {
                if (!it.sep) {
                  if (includesToken(it.start, "newline")) {
                    Object.assign(it, { key: null, sep: [this.sourceToken] });
                  } else {
                    const start2 = getFirstKeyStartProps(it.start);
                    this.stack.push({
                      type: "block-map",
                      offset: this.offset,
                      indent: this.indent,
                      items: [{ start: start2, key: null, sep: [this.sourceToken] }]
                    });
                  }
                } else if (it.value) {
                  map.items.push({ start: [], key: null, sep: [this.sourceToken] });
                } else if (includesToken(it.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start, key: null, sep: [this.sourceToken] }]
                  });
                } else if (isFlowToken(it.key) && !includesToken(it.sep, "newline")) {
                  const start2 = getFirstKeyStartProps(it.start);
                  const key = it.key;
                  const sep = it.sep;
                  sep.push(this.sourceToken);
                  delete it.key;
                  delete it.sep;
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: start2, key, sep }]
                  });
                } else if (start.length > 0) {
                  it.sep = it.sep.concat(start, this.sourceToken);
                } else {
                  it.sep.push(this.sourceToken);
                }
              } else {
                if (!it.sep) {
                  Object.assign(it, { key: null, sep: [this.sourceToken] });
                } else if (it.value || atNextItem) {
                  map.items.push({ start, key: null, sep: [this.sourceToken] });
                } else if (includesToken(it.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: [], key: null, sep: [this.sourceToken] }]
                  });
                } else {
                  it.sep.push(this.sourceToken);
                }
              }
              this.onKeyLine = true;
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs = this.flowScalar(this.type);
              if (atNextItem || it.value) {
                map.items.push({ start, key: fs, sep: [] });
                this.onKeyLine = true;
              } else if (it.sep) {
                this.stack.push(fs);
              } else {
                Object.assign(it, { key: fs, sep: [] });
                this.onKeyLine = true;
              }
              return;
            }
            default: {
              const bv = this.startBlockValue(map);
              if (bv) {
                if (bv.type === "block-seq") {
                  if (!it.explicitKey && it.sep && !includesToken(it.sep, "newline")) {
                    yield* this.pop({
                      type: "error",
                      offset: this.offset,
                      message: "Unexpected block-seq-ind on same line with key",
                      source: this.source
                    });
                    return;
                  }
                } else if (atMapIndent) {
                  map.items.push({ start });
                }
                this.stack.push(bv);
                return;
              }
            }
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *blockSequence(seq) {
        const it = seq.items[seq.items.length - 1];
        switch (this.type) {
          case "newline":
            if (it.value) {
              const end = "end" in it.value ? it.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                seq.items.push({ start: [this.sourceToken] });
            } else
              it.start.push(this.sourceToken);
            return;
          case "space":
          case "comment":
            if (it.value)
              seq.items.push({ start: [this.sourceToken] });
            else {
              if (this.atIndentedComment(it.start, seq.indent)) {
                const prev = seq.items[seq.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start);
                  end.push(this.sourceToken);
                  seq.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
          case "anchor":
          case "tag":
            if (it.value || this.indent <= seq.indent)
              break;
            it.start.push(this.sourceToken);
            return;
          case "seq-item-ind":
            if (this.indent !== seq.indent)
              break;
            if (it.value || includesToken(it.start, "seq-item-ind"))
              seq.items.push({ start: [this.sourceToken] });
            else
              it.start.push(this.sourceToken);
            return;
        }
        if (this.indent > seq.indent) {
          const bv = this.startBlockValue(seq);
          if (bv) {
            this.stack.push(bv);
            return;
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *flowCollection(fc) {
        const it = fc.items[fc.items.length - 1];
        if (this.type === "flow-error-end") {
          let top;
          do {
            yield* this.pop();
            top = this.peek(1);
          } while (top?.type === "flow-collection");
        } else if (fc.end.length === 0) {
          switch (this.type) {
            case "comma":
            case "explicit-key-ind":
              if (!it || it.sep)
                fc.items.push({ start: [this.sourceToken] });
              else
                it.start.push(this.sourceToken);
              return;
            case "map-value-ind":
              if (!it || it.value)
                fc.items.push({ start: [], key: null, sep: [this.sourceToken] });
              else if (it.sep)
                it.sep.push(this.sourceToken);
              else
                Object.assign(it, { key: null, sep: [this.sourceToken] });
              return;
            case "space":
            case "comment":
            case "newline":
            case "anchor":
            case "tag":
              if (!it || it.value)
                fc.items.push({ start: [this.sourceToken] });
              else if (it.sep)
                it.sep.push(this.sourceToken);
              else
                it.start.push(this.sourceToken);
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs = this.flowScalar(this.type);
              if (!it || it.value)
                fc.items.push({ start: [], key: fs, sep: [] });
              else if (it.sep)
                this.stack.push(fs);
              else
                Object.assign(it, { key: fs, sep: [] });
              return;
            }
            case "flow-map-end":
            case "flow-seq-end":
              fc.end.push(this.sourceToken);
              return;
          }
          const bv = this.startBlockValue(fc);
          if (bv)
            this.stack.push(bv);
          else {
            yield* this.pop();
            yield* this.step();
          }
        } else {
          const parent = this.peek(2);
          if (parent.type === "block-map" && (this.type === "map-value-ind" && parent.indent === fc.indent || this.type === "newline" && !parent.items[parent.items.length - 1].sep)) {
            yield* this.pop();
            yield* this.step();
          } else if (this.type === "map-value-ind" && parent.type !== "flow-collection") {
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            fixFlowSeqItems(fc);
            const sep = fc.end.splice(1, fc.end.length);
            sep.push(this.sourceToken);
            const map = {
              type: "block-map",
              offset: fc.offset,
              indent: fc.indent,
              items: [{ start, key: fc, sep }]
            };
            this.onKeyLine = true;
            this.stack[this.stack.length - 1] = map;
          } else {
            yield* this.lineEnd(fc);
          }
        }
      }
      flowScalar(type) {
        if (this.onNewLine) {
          let nl = this.source.indexOf("\n") + 1;
          while (nl !== 0) {
            this.onNewLine(this.offset + nl);
            nl = this.source.indexOf("\n", nl) + 1;
          }
        }
        return {
          type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
      }
      startBlockValue(parent) {
        switch (this.type) {
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return this.flowScalar(this.type);
          case "block-scalar-header":
            return {
              type: "block-scalar",
              offset: this.offset,
              indent: this.indent,
              props: [this.sourceToken],
              source: ""
            };
          case "flow-map-start":
          case "flow-seq-start":
            return {
              type: "flow-collection",
              offset: this.offset,
              indent: this.indent,
              start: this.sourceToken,
              items: [],
              end: []
            };
          case "seq-item-ind":
            return {
              type: "block-seq",
              offset: this.offset,
              indent: this.indent,
              items: [{ start: [this.sourceToken] }]
            };
          case "explicit-key-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            start.push(this.sourceToken);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, explicitKey: true }]
            };
          }
          case "map-value-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, key: null, sep: [this.sourceToken] }]
            };
          }
        }
        return null;
      }
      atIndentedComment(start, indent) {
        if (this.type !== "comment")
          return false;
        if (this.indent <= indent)
          return false;
        return start.every((st) => st.type === "newline" || st.type === "space");
      }
      *documentEnd(docEnd) {
        if (this.type !== "doc-mode") {
          if (docEnd.end)
            docEnd.end.push(this.sourceToken);
          else
            docEnd.end = [this.sourceToken];
          if (this.type === "newline")
            yield* this.pop();
        }
      }
      *lineEnd(token) {
        switch (this.type) {
          case "comma":
          case "doc-start":
          case "doc-end":
          case "flow-seq-end":
          case "flow-map-end":
          case "map-value-ind":
            yield* this.pop();
            yield* this.step();
            break;
          case "newline":
            this.onKeyLine = false;
          // fallthrough
          case "space":
          case "comment":
          default:
            if (token.end)
              token.end.push(this.sourceToken);
            else
              token.end = [this.sourceToken];
            if (this.type === "newline")
              yield* this.pop();
        }
      }
    };
    exports.Parser = Parser;
  }
});

// node_modules/yaml/dist/public-api.js
var require_public_api = __commonJS({
  "node_modules/yaml/dist/public-api.js"(exports) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var errors = require_errors();
    var log2 = require_log();
    var identity = require_identity();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    function parseOptions(options) {
      const prettyErrors = options.prettyErrors !== false;
      const lineCounter$1 = options.lineCounter || prettyErrors && new lineCounter.LineCounter() || null;
      return { lineCounter: lineCounter$1, prettyErrors };
    }
    function parseAllDocuments(source, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      const docs = Array.from(composer$1.compose(parser$1.parse(source)));
      if (prettyErrors && lineCounter2)
        for (const doc of docs) {
          doc.errors.forEach(errors.prettifyError(source, lineCounter2));
          doc.warnings.forEach(errors.prettifyError(source, lineCounter2));
        }
      if (docs.length > 0)
        return docs;
      return Object.assign([], { empty: true }, composer$1.streamInfo());
    }
    function parseDocument(source, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      let doc = null;
      for (const _doc of composer$1.compose(parser$1.parse(source), true, source.length)) {
        if (!doc)
          doc = _doc;
        else if (doc.options.logLevel !== "silent") {
          doc.errors.push(new errors.YAMLParseError(_doc.range.slice(0, 2), "MULTIPLE_DOCS", "Source contains multiple documents; please use YAML.parseAllDocuments()"));
          break;
        }
      }
      if (prettyErrors && lineCounter2) {
        doc.errors.forEach(errors.prettifyError(source, lineCounter2));
        doc.warnings.forEach(errors.prettifyError(source, lineCounter2));
      }
      return doc;
    }
    function parse(src, reviver, options) {
      let _reviver = void 0;
      if (typeof reviver === "function") {
        _reviver = reviver;
      } else if (options === void 0 && reviver && typeof reviver === "object") {
        options = reviver;
      }
      const doc = parseDocument(src, options);
      if (!doc)
        return null;
      doc.warnings.forEach((warning) => log2.warn(doc.options.logLevel, warning));
      if (doc.errors.length > 0) {
        if (doc.options.logLevel !== "silent")
          throw doc.errors[0];
        else
          doc.errors = [];
      }
      return doc.toJS(Object.assign({ reviver: _reviver }, options));
    }
    function stringify(value, replacer, options) {
      let _replacer = null;
      if (typeof replacer === "function" || Array.isArray(replacer)) {
        _replacer = replacer;
      } else if (options === void 0 && replacer) {
        options = replacer;
      }
      if (typeof options === "string")
        options = options.length;
      if (typeof options === "number") {
        const indent = Math.round(options);
        options = indent < 1 ? void 0 : indent > 8 ? { indent: 8 } : { indent };
      }
      if (value === void 0) {
        const { keepUndefined } = options ?? replacer ?? {};
        if (!keepUndefined)
          return void 0;
      }
      if (identity.isDocument(value) && !_replacer)
        return value.toString(options);
      return new Document.Document(value, _replacer, options).toString(options);
    }
    exports.parse = parse;
    exports.parseAllDocuments = parseAllDocuments;
    exports.parseDocument = parseDocument;
    exports.stringify = stringify;
  }
});

// node_modules/yaml/dist/index.js
var require_dist = __commonJS({
  "node_modules/yaml/dist/index.js"(exports) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var Schema = require_Schema();
    var errors = require_errors();
    var Alias = require_Alias();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var cst = require_cst();
    var lexer = require_lexer();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    var publicApi = require_public_api();
    var visit = require_visit();
    exports.Composer = composer.Composer;
    exports.Document = Document.Document;
    exports.Schema = Schema.Schema;
    exports.YAMLError = errors.YAMLError;
    exports.YAMLParseError = errors.YAMLParseError;
    exports.YAMLWarning = errors.YAMLWarning;
    exports.Alias = Alias.Alias;
    exports.isAlias = identity.isAlias;
    exports.isCollection = identity.isCollection;
    exports.isDocument = identity.isDocument;
    exports.isMap = identity.isMap;
    exports.isNode = identity.isNode;
    exports.isPair = identity.isPair;
    exports.isScalar = identity.isScalar;
    exports.isSeq = identity.isSeq;
    exports.Pair = Pair.Pair;
    exports.Scalar = Scalar.Scalar;
    exports.YAMLMap = YAMLMap.YAMLMap;
    exports.YAMLSeq = YAMLSeq.YAMLSeq;
    exports.CST = cst;
    exports.Lexer = lexer.Lexer;
    exports.LineCounter = lineCounter.LineCounter;
    exports.Parser = parser.Parser;
    exports.parse = publicApi.parse;
    exports.parseAllDocuments = publicApi.parseAllDocuments;
    exports.parseDocument = publicApi.parseDocument;
    exports.stringify = publicApi.stringify;
    exports.visit = visit.visit;
    exports.visitAsync = visit.visitAsync;
  }
});

// node_modules/commander/esm.mjs
var import_index = __toESM(require_commander(), 1);
var {
  program,
  createCommand,
  createArgument,
  createOption,
  CommanderError,
  InvalidArgumentError,
  InvalidOptionArgumentError,
  // deprecated old name
  Command,
  Argument,
  Option,
  Help
} = import_index.default;

// src/output.ts
init_errors();
var out = {
  json: false,
  quiet: false,
  verbose: false,
  color: false
};
function configureOutput(o) {
  Object.assign(out, o);
}
var c = (code) => (s) => out.color ? `\x1B[${code}m${s}\x1B[0m` : s;
var bold = c("1");
var dim = c("2");
var red = c("31");
var green = c("32");
var yellow = c("33");
var cyan = c("36");
function log(msg) {
  if (out.verbose) process.stderr.write(dim(msg) + "\n");
}
function info(msg) {
  if (!out.quiet && !out.json) process.stderr.write(msg + "\n");
}
function printJson(data) {
  process.stdout.write(JSON.stringify(data, null, 2) + "\n");
}
function cell(v) {
  if (v === null || v === void 0) return "";
  if (typeof v === "boolean") return v ? "yes" : "no";
  if (Array.isArray(v)) return v.map(cell).join(", ");
  if (typeof v === "object") return JSON.stringify(v);
  return String(v).replace(/\s+/g, " ");
}
function visibleLen(s) {
  return s.replace(/\x1b\[[0-9;]*m/g, "").length;
}
function renderTable(rows, cols) {
  const maxW = Math.max(40, (process.stdout.columns || 120) - 2);
  const data = rows.map((r) => cols.map((col) => cell(col.get ? col.get(r) : r[col.key])));
  const widths = cols.map(
    (col, i) => Math.min(col.width ?? 60, Math.max(col.header.length, ...data.map((d) => visibleLen(d[i]))))
  );
  while (widths.reduce((a, b) => a + b + 2, 0) > maxW) {
    const i = widths.indexOf(Math.max(...widths));
    if (widths[i] <= 8) break;
    widths[i]--;
  }
  const fit = (s, w) => {
    const len = visibleLen(s);
    if (len > w) return s.slice(0, Math.max(0, w - 1)) + "\u2026";
    return s + " ".repeat(w - len);
  };
  const lines = [cols.map((col, i) => bold(fit(col.header, widths[i]))).join("  ")];
  for (const d of data) lines.push(d.map((v, i) => fit(v, widths[i])).join("  ").trimEnd());
  return lines.join("\n");
}
function printList(rows, cols, opts = {}) {
  if (out.json) return printJson(rows);
  if (out.quiet) {
    const k = opts.idKey ?? "id";
    for (const r of rows) process.stdout.write(String(r[k] ?? "") + "\n");
    return;
  }
  if (!rows.length) {
    process.stderr.write(dim(opts.empty ?? "Nothing found.") + "\n");
    return;
  }
  process.stdout.write(renderTable(rows, cols) + "\n");
}
function printObject(obj, opts = {}) {
  if (out.json) return printJson(obj);
  if (out.quiet) {
    const id = obj[opts.idKey ?? "id"];
    if (id !== void 0) process.stdout.write(String(id) + "\n");
    return;
  }
  const keys = opts.fields ?? Object.keys(obj);
  const w = Math.max(...keys.map((k) => k.length));
  for (const k of keys) {
    const v = obj[k];
    if (v === void 0) continue;
    const s = typeof v === "object" && v !== null ? JSON.stringify(v) : cell(v);
    process.stdout.write(`${dim(k.padEnd(w))}  ${s}
`);
  }
}
function printResult(message, obj) {
  if (out.json) return printJson(obj ?? { ok: true, message });
  if (out.quiet) {
    if (obj?.id !== void 0) process.stdout.write(String(obj.id) + "\n");
    return;
  }
  process.stdout.write(green("\u2713") + " " + message + "\n");
}
function printError(e) {
  const err = e instanceof EcampError ? e : new EcampError("error", e instanceof Error ? e.message : String(e));
  if (out.json) {
    process.stderr.write(JSON.stringify(err.toJSON()) + "\n");
  } else {
    process.stderr.write(red("error") + ": " + err.message + "\n");
    for (const v of err.violations ?? []) process.stderr.write(`  - ${v.propertyPath}: ${v.message}
`);
    if (err.candidates?.length) {
      process.stderr.write("  candidates:\n");
      for (const cnd of err.candidates.slice(0, 10)) process.stderr.write(`    ${cnd.id}  ${cnd.label}
`);
    }
    if (err.hint) process.stderr.write(dim("hint: " + err.hint) + "\n");
    if (out.verbose && !(e instanceof EcampError) && e instanceof Error && e.stack) process.stderr.write(dim(e.stack) + "\n");
  }
  return err.exitCode;
}

// src/main.ts
init_errors();

// src/commands/auth.ts
init_client();
init_config();

// src/context.ts
init_client();
init_config();
init_errors();

// src/instance.ts
init_http();
init_errors();
var KNOWN_INSTANCES = {
  ecamp3: "https://www.ecamp3.ch",
  dev: "https://dev.ecamp3.ch",
  pfadimh: "https://camp.pfadimh.ch"
};
function pick(src, key) {
  const m = src.match(new RegExp(`${key}\\s*:\\s*(['"])(.*?)\\1`));
  return m ? m[2] : void 0;
}
function parseEnvironmentJs(src, baseUrl) {
  const abs = (v) => v ? new URL(v, baseUrl + "/").toString().replace(/\/+$/, "") : void 0;
  return {
    apiRoot: abs(pick(src, "API_ROOT_URL")),
    cookiePrefix: pick(src, "COOKIE_PREFIX"),
    printUrl: abs(pick(src, "PRINT_URL"))
  };
}
async function discoverInstance(url, fetchImpl = httpFetch) {
  let env = {};
  try {
    const res = await fetchImpl(`${url}/environment.js`, { signal: AbortSignal.timeout(3e4), redirect: "follow" });
    const text = await res.text();
    if (res.ok && text.includes("window.environment")) {
      const finalBase = new URL(res.url || url).origin;
      env = parseEnvironmentJs(text, finalBase);
      if (finalBase !== new URL(url).origin) url = finalBase;
    }
  } catch (e) {
    throw new EcampError("network", `Could not reach ${url}: ${e.message}`, {
      hint: "Check the instance URL, e.g. --instance https://dev.ecamp3.ch"
    });
  }
  const info2 = {
    url,
    apiRoot: env.apiRoot ?? `${url}/api`,
    cookiePrefix: env.cookiePrefix ?? "",
    printUrl: env.printUrl ?? `${url}/print`,
    discoveredAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  try {
    const res = await fetchImpl(`${info2.apiRoot}/`, {
      headers: { Accept: "application/hal+json" },
      signal: AbortSignal.timeout(3e4)
    });
    const body = await res.json();
    if (!body?._links?.camps) throw new Error("no camps link");
  } catch {
    throw new EcampError("network", `${url} does not look like an eCamp v3 instance (no API at ${info2.apiRoot}/)`, {
      hint: "Use the URL you open in the browser, e.g. https://camp.pfadimh.ch"
    });
  }
  return info2;
}

// src/auth.ts
init_http();
init_client();
init_errors();
function credentialsFromToken(token, refreshToken) {
  const t = token.trim().replace(/^Bearer\s+/i, "");
  const claims = decodeJwt(t);
  return {
    token: t,
    refreshToken: refreshToken || void 0,
    expiresAt: typeof claims.exp === "number" ? claims.exp : void 0,
    user: typeof claims.user === "string" ? claims.user : void 0,
    username: typeof claims.username === "string" ? claims.username : void 0,
    method: "token"
  };
}
async function passwordLogin(client, identifier, password) {
  const res = await httpFetch(client.url("authentication_token"), {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ identifier, password }),
    redirect: "manual",
    signal: AbortSignal.timeout(6e4)
  }).catch((e) => {
    throw new EcampError("network", `Login request failed: ${e.message}`);
  });
  if (res.status === 401 || res.status === 400) {
    throw new EcampError("auth_failed", "Login failed: wrong e-mail or password (or the account is not activated)", {
      status: res.status
    });
  }
  if (res.status === 403 || res.status === 404 || res.status === 405) {
    throw new EcampError("auth_failed", `Password login is not available on ${client.info.url}`, {
      status: res.status,
      hint: "This instance probably uses single sign-on only. Run: ecamp login --sso"
    });
  }
  if (!res.ok) throw new EcampError("auth_failed", `Login failed (HTTP ${res.status})`, { status: res.status });
  const cred = credentialsFromCookies(parseSetCookies(res.headers), client.info.cookiePrefix, "password");
  if (!cred) throw new EcampError("auth_failed", "Login succeeded but the instance returned no token cookies");
  return cred;
}
var PROVIDER_LABELS = {
  oidc: "Single sign-on (OIDC)",
  pbsmidata: "MiData (PBS)",
  cevidb: "CeviDB",
  jubladb: "Jubla-DB",
  google: "Google"
};
async function listSsoProviders(client) {
  const root = await client.request("GET", "", { auth: false });
  const out2 = [];
  for (const [rel, l] of Object.entries(root._links ?? {})) {
    if (!rel.startsWith("oauth") || !l || Array.isArray(l)) continue;
    const key = rel.slice("oauth".length).toLowerCase();
    out2.push({ key, label: PROVIDER_LABELS[key] ?? key, href: l.href });
  }
  return out2.sort((a, b) => a.key === "oidc" ? -1 : b.key === "oidc" ? 1 : 0);
}
async function ssoStart(client, provider) {
  const base = provider.href.replace(/\{[^}]*\}/g, "");
  const startUrl = new URL(client.url(base));
  startUrl.searchParams.set("callback", client.info.url + "/");
  const res = await httpFetch(startUrl, { redirect: "manual", signal: AbortSignal.timeout(6e4) }).catch((e) => {
    throw new EcampError("network", `Could not start SSO login: ${e.message}`);
  });
  const location = res.headers.get("location");
  const cookies = parseSetCookies(res.headers);
  const name = `${client.info.cookiePrefix}oauth_state_jwt`;
  const state = cookies[name] ?? Object.entries(cookies).find(([k]) => k.endsWith("oauth_state_jwt"))?.[1];
  const cookieName = cookies[name] ? name : Object.keys(cookies).find((k) => k.endsWith("oauth_state_jwt"));
  if (res.status < 300 || res.status >= 400 || !location || !state || !cookieName) {
    throw new EcampError("auth_failed", `SSO provider "${provider.key}" did not start a login (HTTP ${res.status})`, {
      status: res.status
    });
  }
  return {
    provider: provider.key,
    authorizeUrl: location,
    stateCookie: `${cookieName}=${state}`,
    callbackPrefix: client.url(`auth/${provider.key}/callback`)
  };
}
async function ssoFinish(client, start, pastedUrl) {
  let u;
  try {
    u = new URL(pastedUrl.trim());
  } catch {
    throw new EcampError("usage", "That is not a URL. Paste the full address from the browser address bar.");
  }
  const expected = new URL(start.callbackPrefix);
  if (u.origin !== expected.origin || !u.pathname.startsWith(expected.pathname)) {
    throw new EcampError("usage", `Expected a URL starting with ${start.callbackPrefix}`, {
      hint: "Copy the address of the page you land on after signing in (it contains ?code=...&state=...)"
    });
  }
  if (!u.searchParams.get("code") || !u.searchParams.get("state")) {
    throw new EcampError("usage", "The URL has no code/state parameters");
  }
  const res = await httpFetch(u, {
    headers: { Cookie: start.stateCookie, Accept: "application/json" },
    redirect: "manual",
    signal: AbortSignal.timeout(6e4)
  }).catch((e) => {
    throw new EcampError("network", `SSO callback failed: ${e.message}`);
  });
  const cred = credentialsFromCookies(parseSetCookies(res.headers), client.info.cookiePrefix, "sso");
  if (!cred) {
    let detail = "";
    try {
      detail = (await res.json()).message ?? "";
    } catch {
    }
    throw new EcampError("auth_failed", `SSO login failed (HTTP ${res.status})${detail ? ": " + detail : ""}`, {
      status: res.status,
      hint: "The login link is valid for 15 minutes and only once. Run ecamp login --sso again."
    });
  }
  return cred;
}

// src/context.ts
async function resolveInstance(g, opts = {}) {
  const cfg = loadConfig();
  const sel = g.instance ?? process.env.ECAMP_URL ?? process.env.ECAMP_PROFILE ?? cfg.current;
  if (!sel) {
    throw new EcampError("usage", "No eCamp instance selected", {
      hint: "Use --instance <url> (e.g. https://dev.ecamp3.ch) or run: ecamp login --instance <url>"
    });
  }
  if (cfg.profiles[sel]) return { name: sel, info: cfg.profiles[sel], isNew: false };
  const url = normalizeUrl(KNOWN_INSTANCES[sel] ?? sel);
  for (const [name2, info3] of Object.entries(cfg.profiles)) {
    if (info3.url === url) return { name: name2, info: info3, isNew: false };
  }
  const info2 = await discoverInstance(url);
  for (const [name2, p] of Object.entries(cfg.profiles)) {
    if (p.url === info2.url) return { name: name2, info: p, isNew: false };
  }
  const name = profileNameFor(info2.url);
  if (opts.save) upsertProfile(name, info2, !cfg.current);
  return { name, info: info2, isNew: true };
}
async function getClient(g, opts = {}) {
  const inst = await resolveInstance(g, { save: false });
  let cred;
  let persist = true;
  if (process.env.ECAMP_TOKEN) {
    cred = credentialsFromToken(process.env.ECAMP_TOKEN, process.env.ECAMP_REFRESH_TOKEN);
    persist = false;
  } else {
    cred = loadCredentials()[inst.name];
  }
  const client = new Client({ profileName: inst.name, info: inst.info, cred, persistCredentials: persist, log });
  client.dryRun = !!g.dryRun;
  const expired = !cred || cred.expiresAt && cred.expiresAt * 1e3 < Date.now() + 3e4 && !cred.refreshToken;
  if (expired && process.env.ECAMP_EMAIL && process.env.ECAMP_PASSWORD) {
    log("logging in non-interactively with ECAMP_EMAIL / ECAMP_PASSWORD");
    client.cred = await passwordLogin(client, process.env.ECAMP_EMAIL, process.env.ECAMP_PASSWORD);
    if (inst.isNew) upsertProfile(inst.name, inst.info, !loadConfig().current);
  }
  if (opts.requireAuth !== false && !client.cred) {
    throw new EcampError("auth_required", `Not logged in to ${inst.info.url}`, {
      hint: `Run: ecamp login --instance ${inst.info.url}   (agents: set ECAMP_TOKEN, or ECAMP_EMAIL + ECAMP_PASSWORD)`
    });
  }
  return client;
}

// src/commands/auth.ts
init_errors();

// src/prompt.ts
init_errors();
import { createInterface } from "node:readline";
import { spawn } from "node:child_process";
var isInteractive = () => !!process.stdin.isTTY && !!process.stderr.isTTY && !process.env.CI;
async function ask(question) {
  if (!process.stdin.isTTY) {
    return readStdinLine(question);
  }
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  try {
    return await new Promise((resolve) => rl.question(question, (a) => resolve(a)));
  } finally {
    rl.close();
  }
}
async function readStdinLine(question) {
  process.stderr.write(question);
  const rl = createInterface({ input: process.stdin });
  for await (const line of rl) {
    rl.close();
    process.stderr.write("\n");
    return line;
  }
  throw new EcampError("usage", "No input on stdin");
}
async function askHidden(question) {
  if (!process.stdin.isTTY) return readStdinLine(question);
  process.stderr.write(question);
  const stdin = process.stdin;
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding("utf8");
  return new Promise((resolve, reject) => {
    let buf = "";
    const onData = (ch) => {
      for (const c3 of ch) {
        if (c3 === "\r" || c3 === "\n") {
          done();
          resolve(buf);
          return;
        }
        if (c3 === "") {
          done();
          reject(new EcampError("aborted", "Aborted"));
          return;
        }
        if (c3 === "\x7F" || c3 === "\b") buf = buf.slice(0, -1);
        else buf += c3;
      }
    };
    const done = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.off("data", onData);
      process.stderr.write("\n");
    };
    stdin.on("data", onData);
  });
}
async function confirm(question, yes) {
  if (yes) return;
  if (!isInteractive()) {
    throw new EcampError("confirmation_required", `${question} Refusing without --yes (non-interactive).`, {
      hint: "Re-run with --yes, or with --dry-run to see what would happen."
    });
  }
  const a = (await ask(`${question} [y/N] `)).trim().toLowerCase();
  if (a !== "y" && a !== "yes" && a !== "j" && a !== "ja") throw new EcampError("aborted", "Aborted");
}
function openBrowser(url) {
  if (process.env.ECAMP_NO_BROWSER || !isInteractive()) return false;
  const cmd = process.platform === "darwin" ? "open" : process.platform === "win32" ? "cmd" : "xdg-open";
  const args = process.platform === "win32" ? ["/c", "start", "", url] : [url];
  try {
    const p = spawn(cmd, args, { stdio: "ignore", detached: true });
    p.on("error", () => {
    });
    p.unref();
    return true;
  } catch {
    return false;
  }
}

// src/cmd.ts
init_errors();

// src/resolve.ts
init_client();
init_errors();
init_model();

// src/time.ts
init_errors();
function parseDate(input) {
  const s = input.trim().toLowerCase();
  if (s === "today" || s === "heute") return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  let ymd;
  if (m) ymd = [m[1], m[2], m[3]];
  m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (m) ymd = [m[3], m[2], m[1]];
  if (!ymd) throw new EcampError("usage", `Invalid date "${input}" (use YYYY-MM-DD or DD.MM.YYYY)`);
  const iso = `${ymd[0]}-${ymd[1].padStart(2, "0")}-${ymd[2].padStart(2, "0")}`;
  const d = /* @__PURE__ */ new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso) {
    throw new EcampError("usage", `"${input}" is not a calendar date`);
  }
  return iso;
}
function parseClock(input) {
  const m = input.trim().match(/^(\d{1,2})(?::|h|\.)?(\d{2})?$/);
  if (!m) throw new EcampError("usage", `Invalid time "${input}" (use HH:MM)`);
  const h = Number(m[1]);
  const min = Number(m[2] ?? "0");
  if (h > 24 || min > 59) throw new EcampError("usage", `Invalid time "${input}"`);
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}
function parseDateTime(input) {
  const s = input.trim();
  const m = s.match(/^(\S+?)[ T](\d{1,2}(?::\d{2})?)(?::\d{2})?(?:\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/);
  if (!m) throw new EcampError("usage", `Invalid date/time "${input}" (use "YYYY-MM-DD HH:MM")`);
  return `${parseDate(m[1])}T${parseClock(m[2])}:00+00:00`;
}
function addMinutes(iso, minutes) {
  const d = new Date(iso);
  d.setUTCMinutes(d.getUTCMinutes() + minutes);
  return toEcamp(d);
}
function toEcamp(d) {
  return d.toISOString().replace(/\.\d{3}Z$/, "+00:00");
}
function parseDuration(input) {
  const s = input.trim().toLowerCase();
  let m = s.match(/^(\d+)h(?:(\d+)m?)?$/);
  if (m) return Number(m[1]) * 60 + Number(m[2] ?? 0);
  m = s.match(/^(\d+):(\d{2})$/);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  m = s.match(/^(\d+)(?:m|min)?$/);
  if (m) return Number(m[1]);
  throw new EcampError("usage", `Invalid duration "${input}" (e.g. 90m, 1h30, 1:30)`);
}
function fmtDateTime(iso) {
  if (!iso) return "";
  return iso.replace("T", " ").replace(/:\d{2}([+-]\d{2}:\d{2}|Z)?$/, "");
}
function fmtTime(iso) {
  if (!iso) return "";
  return iso.slice(11, 16);
}
function minutesBetween(a, b) {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 6e4);
}
function dayDate(periodStart, dayNumber) {
  const d = /* @__PURE__ */ new Date(`${periodStart}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dayNumber - 1);
  return d.toISOString().slice(0, 10);
}

// src/resolve.ts
var ID_RE = /^[0-9a-f]{12}$/;
function isId(s) {
  return ID_RE.test(s);
}
function pickOne(ref, items, kind, keys, label, id) {
  const r = ref.trim();
  const byId = items.filter((t) => id(t) === r || id(t) === idFromIri(r));
  if (byId.length === 1) return byId[0];
  const vals = (t) => keys.map((k) => k(t)).filter((v) => !!v);
  const levels = [
    (v) => v === r,
    (v) => v.toLowerCase() === r.toLowerCase(),
    (v) => v.toLowerCase().includes(r.toLowerCase())
  ];
  for (const test of levels) {
    const hits = items.filter((t) => vals(t).some(test));
    if (hits.length === 1) return hits[0];
    if (hits.length > 1) {
      throw new EcampError("ambiguous", `"${ref}" matches ${hits.length} ${plural(kind)}`, {
        candidates: hits.map((t) => ({ id: id(t), label: label(t) })),
        hint: "Use the id instead"
      });
    }
  }
  const words = r.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  const score = (t) => vals(t).reduce((s, v) => s + words.filter((w) => v.toLowerCase().includes(w.slice(0, 3))).length, 0);
  const ranked = [...items].sort((a, b) => score(b) - score(a));
  throw new EcampError("not_found", `No ${kind} matches "${ref}"`, {
    candidates: ranked.slice(0, 8).map((t) => ({ id: id(t), label: label(t) })),
    ...items.length > 8 && { hint: `${items.length} ${plural(kind)} in total; list them with --json` }
  });
}
function plural(kind) {
  return kind.endsWith("y") && !/[aeiou]y$/.test(kind) ? kind.slice(0, -1) + "ies" : kind + "s";
}
async function currentUserIri(client) {
  if (client.cred?.user) return client.cred.user;
  throw new EcampError("auth_required", "Not logged in");
}
async function listMyCamps(client) {
  const user = await currentUserIri(client);
  return (await client.list("camps", { campCollaborator: user })).map(toCamp);
}
async function listPrototypes(client) {
  return (await client.list("camps", { isPrototype: "true" })).map(toCamp);
}
async function resolveCamp(client, ref) {
  const r = ref ?? process.env.ECAMP_CAMP ?? client.info.defaultCamp;
  if (!r) {
    const camps2 = await listMyCamps(client);
    if (camps2.length === 1) return camps2[0];
    throw new EcampError("usage", "Which camp? Pass --camp <id|title|shortTitle> (or set one: ecamp camp use <camp>)", {
      candidates: camps2.map((c3) => ({ id: c3.id, label: campLabel(c3) }))
    });
  }
  if (isId(r) || r.startsWith("/")) {
    try {
      return toCamp(await client.get(`camps/${idFromIri(r)}`));
    } catch (e) {
      if (!(e instanceof EcampError && e.code === "not_found")) throw e;
    }
  }
  const camps = await listMyCamps(client);
  return pickOne(r, camps, "camp", [(c3) => c3.shortTitle, (c3) => c3.title], campLabel, (c3) => c3.id);
}
function campLabel(c3) {
  return c3.shortTitle && c3.shortTitle !== c3.title ? `${c3.title} (${c3.shortTitle})` : c3.title;
}
var campIri = (client, camp) => client.iri(`camps/${camp.id}`);
async function listPeriods(client, camp) {
  const ps = (await client.list("periods", { camp: campIri(client, camp) })).map(toPeriod);
  return ps.sort((a, b) => a.start.localeCompare(b.start));
}
async function resolvePeriod(client, camp, ref) {
  const ps = await listPeriods(client, camp);
  if (!ref) {
    if (ps.length === 1) return ps[0];
    throw new EcampError("usage", `Camp has ${ps.length} periods; pass --period <id|description|number>`, {
      candidates: ps.map((p) => ({ id: p.id, label: periodLabel(p) }))
    });
  }
  if (/^\d{1,2}$/.test(ref) && Number(ref) >= 1 && Number(ref) <= ps.length) return ps[Number(ref) - 1];
  return pickOne(ref, ps, "period", [(p) => p.description], periodLabel, (p) => p.id);
}
var periodLabel = (p) => `${p.description ?? ""} ${p.start}..${p.end}`.trim();
async function listDays(client, period) {
  return (await client.list(`periods/${period.id}/days`)).map(toDay).sort((a, b) => a.number - b.number);
}
async function resolveDay(client, camp, ref, periodRef) {
  const periods = periodRef ? [await resolvePeriod(client, camp, periodRef)] : await listPeriods(client, camp);
  if (/^\d{1,3}$/.test(ref)) {
    const period = periodRef ? periods[0] : await resolvePeriod(client, camp, void 0);
    const days = await listDays(client, period);
    const day = days.find((d) => d.number === Number(ref));
    if (!day) throw new EcampError("not_found", `Period has no day ${ref} (it has ${days.length})`);
    return { day, period };
  }
  if (isId(ref)) {
    for (const p of periods) {
      const d = (await listDays(client, p)).find((x) => x.id === ref);
      if (d) return { day: d, period: p };
    }
    throw new EcampError("not_found", `No day with id ${ref}`);
  }
  const date = parseDate(ref);
  for (const p of periods) {
    if (date < p.start || date > p.end) continue;
    const d = (await listDays(client, p)).find((x) => x.date === date);
    if (d) return { day: d, period: p };
  }
  throw new EcampError("not_found", `No camp day on ${date}`, {
    candidates: periods.map((p) => ({ id: p.id, label: periodLabel(p) }))
  });
}
async function listCategories(client, camp) {
  return (await client.list(`camps/${camp.id}/categories`)).map(toCategory);
}
async function resolveCategory(client, camp, ref, cats) {
  const list = cats ?? await listCategories(client, camp);
  return pickOne(ref, list, "category", [(c3) => c3.short, (c3) => c3.name], (c3) => `${c3.short} ${c3.name}`, (c3) => c3.id);
}
async function listActivities(client, camp) {
  return (await client.list(`camps/${camp.id}/activities`)).map(toActivity);
}
async function resolveActivity(client, camp, ref, acts) {
  if (isId(ref)) {
    try {
      return toActivity(await client.get(`activities/${ref}`));
    } catch (e) {
      if (!(e instanceof EcampError && e.code === "not_found")) throw e;
    }
  }
  const list = acts ?? await listActivities(client, camp);
  const byNumber = list.filter((a) => a.scheduleEntries.some((s) => s.number === ref));
  if (byNumber.length === 1) return byNumber[0];
  return pickOne(ref, list, "activity", [(a) => a.title], activityLabel, (a) => a.id);
}
var activityLabel = (a) => `${a.scheduleEntries.map((s) => s.number).filter(Boolean).join(",")} ${a.title}`.trim();
async function listCollaborators(client, camp) {
  return (await client.list("camp_collaborations", { camp: campIri(client, camp) })).map(toCollaborator);
}
async function resolveCollaborator(client, camp, ref, list) {
  const cs = list ?? await listCollaborators(client, camp);
  if (ref === "me") {
    const me = idFromIri(client.cred?.user);
    const hit = cs.find((c3) => c3.userId === me);
    if (hit) return hit;
    throw new EcampError("not_found", "You are not a collaborator of this camp");
  }
  const byUser = cs.filter((c3) => c3.userId === ref);
  if (byUser.length === 1) return byUser[0];
  return pickOne(
    ref,
    cs,
    "collaborator",
    [(c3) => c3.name, (c3) => c3.inviteEmail, (c3) => c3.abbreviation],
    (c3) => `${c3.name ?? c3.inviteEmail} (${c3.role}, ${c3.status})`,
    (c3) => c3.id
  );
}
async function listProgressLabels(client, camp) {
  return (await client.list(`camps/${camp.id}/activity_progress_labels`)).map(toProgressLabel).sort((a, b) => a.position - b.position);
}
async function resolveProgressLabel(client, camp, ref) {
  const ls = await listProgressLabels(client, camp);
  return pickOne(ref, ls, "progress label", [(l) => l.title], (l) => l.title, (l) => l.id);
}
async function listMaterialLists(client, camp) {
  return (await client.list("material_lists", { camp: campIri(client, camp) })).map(toMaterialList);
}
async function resolveMaterialList(client, camp, ref) {
  const ls = await listMaterialLists(client, camp);
  return pickOne(ref, ls, "material list", [(l) => l.name], (l) => l.name, (l) => l.id);
}
async function listChecklists(client, camp) {
  return (await client.list(`camps/${camp.id}/checklists`)).map(toChecklist);
}
async function resolveChecklist(client, camp, ref) {
  const ls = await listChecklists(client, camp);
  return pickOne(ref, ls, "checklist", [(l) => l.name], (l) => l.name, (l) => l.id);
}

// src/cmd.ts
function action(fn) {
  return async (...a) => {
    const cmd = a[a.length - 1];
    const opts = cmd.opts();
    const g = cmd.optsWithGlobals();
    const positional = a.slice(0, a.length - 2);
    await fn(positional, opts, g, cmd);
  };
}
var campOption = () => new Option("-c, --camp <camp>", "camp id, title or short title (default: ecamp camp use / ECAMP_CAMP)");
function reportDryRun(client) {
  if (!client.dryRun) return false;
  if (out.json) printJson({ dryRun: true, requests: client.planned });
  else {
    process.stdout.write(`dry run: ${client.planned.length} write request(s) would be sent
`);
    for (const p of client.planned) {
      process.stdout.write(`  ${p.method} ${p.path}${p.body !== void 0 ? " " + JSON.stringify(p.body) : ""}
`);
    }
  }
  return true;
}
function parseJsonArg(s, what = "JSON") {
  try {
    return JSON.parse(s);
  } catch (e) {
    throw new EcampError("usage", `Invalid ${what}: ${e.message}`);
  }
}
var collect = (v, prev = []) => [...prev, v];
function examples(cmd, lines) {
  const text = "Examples:\n" + lines.map((l) => `  $ ${l}`).join("\n");
  cmd.addHelpText("after", "\n" + text);
  cmd._ecampExamples = text;
  return cmd;
}

// src/commands/auth.ts
function registerAuth(program2) {
  const login = program2.command("login").description("Log in to an eCamp instance (password, single sign-on, or an existing token)").option("--sso [provider]", "log in with single sign-on in the browser (oidc, pbsmidata, google, ...)").option("-e, --email <email>", "e-mail for password login (or ECAMP_EMAIL)").option("--password-stdin", "read the password from stdin (or set ECAMP_PASSWORD)").option("--token <jwt>", "store an existing JWT (e.g. copied from another session)").option("--refresh-token <token>", "refresh token to store together with --token").option("--callback-url <url>", "SSO: the URL the browser landed on (skips the prompt)").option("--no-browser", "SSO: print the login URL instead of opening a browser").action(
    action(async (_a, o, g) => {
      const inst2 = await resolveInstance(g, { save: false });
      const client = new Client({ profileName: inst2.name, info: inst2.info, log });
      let cred;
      if (o.token) {
        cred = credentialsFromToken(o.token, o.refreshToken);
      } else if (o.sso !== void 0) {
        const providers = await listSsoProviders(client);
        if (!providers.length) throw new EcampError("auth_failed", `${inst2.info.url} offers no single sign-on`);
        const want = typeof o.sso === "string" ? o.sso.toLowerCase() : void 0;
        const provider = want ? providers.find((p) => p.key === want) : providers[0];
        if (!provider) {
          throw new EcampError("usage", `Unknown SSO provider "${want}"`, {
            candidates: providers.map((p) => ({ id: p.key, label: p.label }))
          });
        }
        const start = await ssoStart(client, provider);
        let pasted = o.callbackUrl;
        if (!pasted) {
          const opened = o.browser !== false && openBrowser(start.authorizeUrl);
          process.stderr.write(
            `
${bold("Sign in with " + provider.label)}${opened ? " (browser opened)" : ""}:

  ${start.authorizeUrl}

After signing in, the browser shows an error page or JSON. That is expected.
Copy the full address from the address bar (it starts with ${start.callbackPrefix}?code=...)
and paste it here. The link is valid for 15 minutes.

`
          );
          if (out.json) process.stdout.write(JSON.stringify({ step: "sso_authorize", authorizeUrl: start.authorizeUrl, callbackPrefix: start.callbackPrefix }) + "\n");
          pasted = await ask("Callback URL: ");
        }
        cred = await ssoFinish(client, start, pasted);
      } else {
        const email = o.email ?? process.env.ECAMP_EMAIL ?? (isInteractive() ? await ask("E-mail: ") : void 0);
        if (!email) throw new EcampError("usage", "Pass --email (or ECAMP_EMAIL), or use --sso / --token");
        let password = process.env.ECAMP_PASSWORD;
        if (o.passwordStdin) password = (await ask("")).replace(/\r?\n$/, "");
        if (!password) {
          if (!isInteractive()) throw new EcampError("usage", "No password: use --password-stdin or ECAMP_PASSWORD");
          password = await askHidden("Password: ");
        }
        cred = await passwordLogin(client, email.trim(), password);
      }
      client.cred = cred;
      const me = await client.get(cred.user ?? "users");
      upsertProfile(inst2.name, inst2.info, true);
      saveCredentials(inst2.name, cred);
      const user = { id: me.id, displayName: me.displayName };
      printResult(`Logged in to ${inst2.info.url} as ${me.displayName ?? cred.username} (profile ${inst2.name})`, {
        ok: true,
        profile: inst2.name,
        instance: inst2.info.url,
        user,
        username: cred.username ?? null,
        method: cred.method,
        expiresAt: cred.expiresAt ? new Date(cred.expiresAt * 1e3).toISOString() : null,
        refreshable: !!cred.refreshToken
      });
    })
  );
  examples(login, [
    "ecamp login --instance https://www.ecamp3.ch --email me@example.com",
    "ecamp login --instance https://camp.pfadimh.ch --sso",
    "ECAMP_PASSWORD=... ecamp login -i dev -e test@example.com   # non-interactive",
    'ecamp login -i pfadimh --token "$JWT"'
  ]);
  program2.command("logout").description("Forget the stored token for the instance").option("--all", "log out of every profile").action(
    action(async (_a, o, g) => {
      const names = o.all ? Object.keys(loadCredentials()) : [(await resolveInstance(g)).name];
      for (const n of names) saveCredentials(n, void 0);
      printResult(`Logged out (${names.join(", ") || "nothing stored"})`, { ok: true, profiles: names });
    })
  );
  program2.command("whoami").description("Show the logged-in user and instance").action(
    action(async (_a, _o, g) => {
      const client = await getClient(g);
      const me = await client.get(client.cred.user);
      const profileIri = me._links?.profile?.href;
      const profile = profileIri ? await client.get(profileIri) : void 0;
      printObject({
        instance: client.info.url,
        profile: client.profileName,
        userId: me.id,
        displayName: me.displayName,
        email: profile?.email ?? client.cred?.username ?? null,
        firstname: profile?.firstname ?? null,
        surname: profile?.surname ?? null,
        nickname: profile?.nickname ?? null,
        language: profile?.language ?? null,
        tokenExpires: client.cred?.expiresAt ? new Date(client.cred.expiresAt * 1e3).toISOString() : null,
        defaultCamp: client.info.defaultCamp ?? null
      });
    })
  );
  const auth = program2.command("auth").description("Token helpers for scripts and agents");
  auth.command("token").description("Print the current JWT (refreshed if needed), e.g. for curl or ECAMP_TOKEN").action(
    action(async (_a, _o, g) => {
      const client = await getClient(g);
      if (client.cred?.expiresAt && client.cred.expiresAt * 1e3 < Date.now() + 10 * 6e4 && client.cred.refreshToken) {
        await client.refresh();
      }
      if (out.json) printJson({ token: client.cred.token, expiresAt: client.cred.expiresAt ?? null });
      else process.stdout.write(client.cred.token + "\n");
    })
  );
  auth.command("status").description("Show login state of all profiles (no network)").action(
    action(async () => {
      const cfg = loadConfig();
      const creds = loadCredentials();
      const rows = Object.entries(cfg.profiles).map(([name, p]) => {
        const c3 = creds[name];
        const exp = c3?.expiresAt ? c3.expiresAt * 1e3 : void 0;
        return {
          profile: name,
          current: cfg.current === name,
          instance: p.url,
          user: c3?.username ?? null,
          method: c3?.method ?? null,
          state: !c3 ? "logged out" : exp && exp < Date.now() ? c3.refreshToken ? "expired (refreshable)" : "expired" : "logged in",
          expiresAt: exp ? new Date(exp).toISOString() : null
        };
      });
      printList(rows, [
        { key: "current", header: "", get: (r) => r.current ? "*" : "" },
        { key: "profile", header: "PROFILE" },
        { key: "instance", header: "INSTANCE" },
        { key: "user", header: "USER" },
        { key: "state", header: "STATE" }
      ], { idKey: "profile", empty: "No profiles. Run: ecamp login --instance <url>" });
    })
  );
  const inst = program2.command("instance").alias("profile").description("Manage instance profiles (camp.pfadimh.ch, ecamp3.ch, ...)");
  inst.command("list").alias("ls").description("List profiles").action(
    action(async () => {
      const cfg = loadConfig();
      const rows = Object.entries(cfg.profiles).map(([name, p]) => ({
        name,
        current: cfg.current === name,
        url: p.url,
        apiRoot: p.apiRoot,
        printUrl: p.printUrl,
        cookiePrefix: p.cookiePrefix,
        defaultCamp: p.defaultCamp ?? null
      }));
      printList(rows, [
        { key: "current", header: "", get: (r) => r.current ? "*" : "" },
        { key: "name", header: "NAME" },
        { key: "url", header: "URL" },
        { key: "defaultCamp", header: "DEFAULT CAMP" }
      ], { idKey: "name", empty: "No profiles yet. Known instances: " + Object.entries(KNOWN_INSTANCES).map(([k, v]) => `${k}=${v}`).join(", ") });
    })
  );
  inst.command("add <url>").description("Add a profile (discovers API root, cookie prefix and print URL)").option("-n, --name <name>", "profile name (default: host name)").action(
    action(async ([url], o, g) => {
      const r = await resolveInstance({ ...g, instance: url }, { save: false });
      const name = o.name ?? r.name;
      upsertProfile(name, r.info, !loadConfig().current);
      printResult(`Added profile ${name} -> ${r.info.url}`, { ok: true, name, ...r.info });
    })
  );
  inst.command("use <name>").description("Make a profile the default").action(
    action(async ([name]) => {
      if (!loadConfig().profiles[name]) throw new EcampError("not_found", `No profile ${name}`);
      setCurrentProfile(name);
      printResult(`Default profile: ${name}`, { ok: true, current: name });
    })
  );
  inst.command("remove <name>").alias("rm").description("Remove a profile and its stored token").action(
    action(async ([name]) => {
      removeProfile(name);
      printResult(`Removed profile ${name}`, { ok: true, removed: name });
    })
  );
  inst.command("path").description("Print the config directory").action(action(async () => void process.stdout.write(configDir() + "\n")));
}

// src/commands/camp.ts
init_config();
init_errors();
init_model();

// src/describe.ts
init_client();

// src/html.ts
var ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'" };
function htmlToText(html) {
  if (!html) return "";
  let s = unwrapListParagraphs(html);
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<li[^>]*>/gi, "\n- ");
  s = s.replace(/<\/(p|div|h[1-6]|ul|ol)>/gi, "\n");
  s = s.replace(/<[^>]+>/g, "");
  s = s.replace(/&(#?\w+);/g, (m, e) => ENTITIES[e] ?? (e.startsWith("#") ? String.fromCharCode(Number(e.slice(1))) : m));
  return s.split("\n").map((l) => l.trimEnd()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function textToHtml(text) {
  const t = text.replace(/\r\n/g, "\n").trim();
  if (!t) return "";
  if (/^<[a-z]/i.test(t)) return t;
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
  const out2 = [];
  const blocks = t.split(/\n\s*\n/);
  for (const b of blocks) {
    const lines = b.split("\n");
    if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
      out2.push("<ul>" + lines.map((l) => `<li><p>${inline(l.replace(/^\s*[-*]\s+/, ""))}</p></li>`).join("") + "</ul>");
    } else if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l))) {
      out2.push("<ol>" + lines.map((l) => `<li><p>${inline(l.replace(/^\s*\d+[.)]\s+/, ""))}</p></li>`).join("") + "</ol>");
    } else {
      out2.push(`<p>${lines.map(inline).join("<br>")}</p>`);
    }
  }
  return out2.join("");
}
function truncate(s, n) {
  if (!n || s.length <= n) return s;
  return s.slice(0, n - 1).trimEnd() + "\u2026";
}
function htmlToMarkdown(html) {
  if (!html) return "";
  let s = unwrapListParagraphs(html);
  s = s.replace(/<(strong|b)>(.*?)<\/\1>/gis, "**$2**");
  s = s.replace(/<(em|i)>(.*?)<\/\1>/gis, "*$2*");
  s = s.replace(/<ol[^>]*>(.*?)<\/ol>/gis, (_m, inner) => {
    let n = 0;
    return "\n\n" + inner.replace(/<li[^>]*>/gi, () => `
${++n}. `) + "\n\n";
  });
  s = s.replace(/<ul[^>]*>(.*?)<\/ul>/gis, (_m, inner) => "\n\n" + inner.replace(/<li[^>]*>/gi, "\n- ") + "\n\n");
  s = s.replace(/<\/li>/gi, "");
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<\/p>\s*<p[^>]*>/gi, "\n\n");
  s = s.replace(/<\/?p[^>]*>/gi, (m) => m.startsWith("</") ? "" : "");
  s = s.replace(/<[^>]+>/g, "");
  s = s.replace(/&(#?\w+);/g, (m, e) => ENTITIES[e] ?? (e.startsWith("#") ? String.fromCharCode(Number(e.slice(1))) : m));
  return s.split("\n").map((l) => l.trimEnd()).join("\n").replace(/\n{3,}/g, "\n\n").replace(/^(\d+\. |- )(.*)\n\n(?=\d+\. |- )/gm, "$1$2\n").trim();
}
function unwrapListParagraphs(html) {
  return html.replace(/<li([^>]*)>\s*<p[^>]*>/gi, "<li$1>").replace(/<\/p>\s*<\/li>/gi, "</li>");
}

// src/describe.ts
init_model();
var WEEKDAYS_DE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
function weekday(date) {
  return WEEKDAYS_DE[(/* @__PURE__ */ new Date(`${date}T00:00:00Z`)).getUTCDay()];
}
function contentNodeText(n, materials = []) {
  const d = n.data ?? {};
  switch (n.kind) {
    case "single_texts":
      return htmlToText(d.html) || null;
    case "storyboards": {
      const sections = Object.values(d.sections ?? {}).sort(
        (a, b) => (a.position ?? 0) - (b.position ?? 0)
      );
      const rows = sections.map((s) => [s.column1, htmlToText(s.column2Html), s.column3].map((x) => String(x ?? "").trim())).filter((r) => r.some(Boolean)).map((r) => `${r[0] ? r[0] + " | " : ""}${r[1]}${r[2] ? " | " + r[2] : ""}`);
      return rows.length ? rows.join("\n") : null;
    }
    case "multi_selects": {
      const opts = d.options ?? {};
      const on = Object.entries(opts).filter(([, v]) => v?.checked).map(([k]) => k);
      return on.length ? on.join(", ") : null;
    }
    case "material_nodes": {
      const items = materials.filter((m) => m.materialNodeId === n.id);
      return items.length ? items.map((m) => [m.quantity, m.unit, m.article].filter((x) => x !== null && x !== "").join(" ")).join("; ") : null;
    }
    default:
      return null;
  }
}
async function describeCamp(client, camp, opts) {
  const [periods, categories, collaborators, activities, labels] = await Promise.all([
    listPeriods(client, camp),
    listCategories(client, camp),
    listCollaborators(client, camp),
    listActivities(client, camp),
    listProgressLabels(client, camp)
  ]);
  const daysByPeriod = /* @__PURE__ */ new Map();
  await Promise.all(periods.map(async (p) => daysByPeriod.set(p.id, await listDays(client, p))));
  let nodesByRoot = /* @__PURE__ */ new Map();
  let materials = [];
  if (opts.content) {
    const [nodeLists, mats] = await Promise.all([
      Promise.all(periods.map((p) => client.list("content_nodes", { period: client.iri(`periods/${p.id}`) }))),
      client.list("material_items", { camp: campIri(client, camp) })
    ]);
    materials = mats.map(toMaterialItem);
    nodesByRoot = /* @__PURE__ */ new Map();
    for (const r of nodeLists.flat()) {
      const root = idFromIri(link(r, "root"));
      if (!root) continue;
      const arr = nodesByRoot.get(root) ?? [];
      if (!arr.some((x) => x.id === r.id)) arr.push(toContentNode(r));
      nodesByRoot.set(root, arr);
    }
  }
  const catById = new Map(categories.map((c3) => [c3.id, c3]));
  const colById = new Map(collaborators.map((c3) => [c3.id, c3]));
  const who = (ids) => ids.map((id) => colById.get(id)).filter((c3) => !!c3).map((c3) => c3.abbreviation || c3.name || c3.inviteEmail || c3.id);
  const activityContent = (a) => {
    if (!opts.content || !a.rootContentNodeId) return void 0;
    const nodes = (nodesByRoot.get(a.rootContentNodeId) ?? []).sort((x, y) => x.position - y.position);
    const out2 = {};
    for (const n of nodes) {
      const t = contentNodeText(n, materials);
      if (!t) continue;
      const key = n.instanceName || n.type;
      out2[key] = truncate(out2[key] ? out2[key] + "\n" + t : t, opts.maxChars);
    }
    return out2;
  };
  const json = {
    camp: {
      id: camp.id,
      title: camp.title,
      shortTitle: camp.shortTitle,
      motto: camp.motto,
      place: [camp.addressName, camp.addressStreet, [camp.addressZipcode, camp.addressCity].filter(Boolean).join(" ")].filter(Boolean).join(", ") || null,
      organizer: camp.organizer,
      kind: camp.kind
    },
    team: collaborators.filter((c3) => c3.status !== "inactive").map((c3) => ({ id: c3.id, name: c3.name ?? c3.inviteEmail, abbreviation: c3.abbreviation, role: c3.role, status: c3.status })),
    categories: categories.map((c3) => ({ id: c3.id, short: c3.short, name: c3.name, color: c3.color })),
    progressLabels: labels.map((l) => l.title),
    periods: periods.map((p) => ({
      id: p.id,
      description: p.description,
      start: p.start,
      end: p.end,
      days: (daysByPeriod.get(p.id) ?? []).map((d) => ({
        id: d.id,
        number: d.number,
        date: d.date,
        weekday: weekday(d.date),
        responsibles: who(d.responsibles),
        entries: activities.flatMap((a) => a.scheduleEntries.filter((s) => s.dayId === d.id).map((s) => ({ a, s }))).sort((x, y) => x.s.start.localeCompare(y.s.start) || (x.s.left ?? 0) - (y.s.left ?? 0)).map(({ a, s }) => ({
          scheduleEntryId: s.id,
          activityId: a.id,
          number: s.number,
          start: fmtTime(s.start),
          end: fmtTime(s.end),
          category: catById.get(a.categoryId ?? "")?.short ?? null,
          title: a.title,
          location: a.location || null,
          responsibles: who(a.responsibles),
          progress: a.progressLabel,
          ...opts.content && { content: activityContent(a) }
        }))
      }))
    })),
    unscheduledActivities: activities.filter((a) => !a.scheduleEntries.length).map((a) => ({ id: a.id, title: a.title, category: catById.get(a.categoryId ?? "")?.short ?? null }))
  };
  const L = [];
  L.push(`# ${camp.title}${camp.shortTitle ? ` (${camp.shortTitle})` : ""}  [${camp.id}]`);
  if (camp.motto) L.push(`Motto: ${camp.motto}`);
  if (json.camp.place) L.push(`Ort: ${json.camp.place}`);
  if (camp.organizer) L.push(`Veranstalter: ${camp.organizer}`);
  L.push(`Team: ${json.team.map((t) => `${t.name}${t.abbreviation ? " [" + t.abbreviation + "]" : ""} (${t.role}${t.status === "invited" ? ", eingeladen" : ""})`).join("; ") || "-"}`);
  L.push(`Kategorien: ${categories.map((c3) => `${c3.short}=${c3.name}`).join(", ") || "-"}`);
  for (const p of json.periods) {
    L.push("");
    L.push(`## ${p.description ?? "Abschnitt"} ${p.start}..${p.end}  [${p.id}]`);
    for (const d of p.days) {
      L.push(`### Tag ${d.number} ${d.weekday} ${d.date}${d.responsibles.length ? "  Tagesverantwortlich: " + d.responsibles.join(", ") : ""}`);
      if (!d.entries.length) L.push("  (kein Programm)");
      for (const e of d.entries) {
        const meta = [e.location && `@${e.location}`, e.responsibles.length && `wer: ${e.responsibles.join(",")}`, e.progress && `[${e.progress}]`].filter(Boolean);
        L.push(`  ${e.start}-${e.end} ${e.number ?? ""} ${e.category ? e.category + " " : ""}${e.title}${meta.length ? "  " + meta.join("  ") : ""}  {${e.activityId}}`);
        if (e.content) {
          for (const [k, v] of Object.entries(e.content)) {
            L.push(`      ${k}: ${v.replace(/\n/g, "\n        ")}`);
          }
        }
      }
    }
  }
  if (json.unscheduledActivities.length) {
    L.push("");
    L.push(`## Ohne Termin: ${json.unscheduledActivities.map((a) => a.title).join(", ")}`);
  }
  return { text: L.join("\n") + "\n", json };
}

// src/commands/camp.ts
var CAMP_FIELDS = {
  title: "title",
  "short-title": "shortTitle",
  motto: "motto",
  "address-name": "addressName",
  "address-street": "addressStreet",
  "address-zipcode": "addressZipcode",
  "address-city": "addressCity",
  organizer: "organizer",
  kind: "kind",
  "coach-name": "coachName",
  "course-number": "courseNumber",
  "course-kind": "courseKind",
  "training-advisor-name": "trainingAdvisorName"
};
function addCampFieldOptions(cmd) {
  cmd.option("--short-title <s>", 'Kurztitel, e.g. "SoLa 26"').option("--motto <s>", "Motto / Lagerthema").option("--address-name <s>", "Lagerplatz / Lagerhaus").option("--address-street <s>", "street").option("--address-zipcode <s>", "PLZ").option("--address-city <s>", "Ort").option("--organizer <s>", "Veranstalter (e.g. Pfadi Meilen-Herrliberg)").option("--kind <s>", "Lagerart (e.g. Sommerlager)").option("--coach-name <s>", "J+S Coach").option("--course-number <s>", "J+S Kursnummer").option("--course-kind <s>", "Kursart").option("--training-advisor-name <s>", "LKB / Kursbetreuer").option("--print-ys-logo <bool>", "J+S logo on the Picasso (true/false)").option("--shared <bool>", "make the programme publicly readable (true/false)");
  return cmd;
}
function campFieldsFrom(o) {
  const body = {};
  for (const [flag, key] of Object.entries(CAMP_FIELDS)) {
    const optKey = flag.replace(/-([a-z])/g, (_, c3) => c3.toUpperCase());
    if (o[optKey] !== void 0) body[key] = o[optKey] === "" ? null : o[optKey];
  }
  if (o.printYsLogo !== void 0) body.printYSLogoOnPicasso = String(o.printYsLogo) === "true";
  if (o.shared !== void 0) body.isShared = String(o.shared) === "true";
  return body;
}
function parsePeriodSpec(spec) {
  const [range, ...desc] = spec.split("=");
  const [a, b] = range.split("..");
  if (!a || !b) throw new EcampError("usage", `Invalid period "${spec}" (use START..END[=description])`);
  const start = parseDate(a);
  const end = parseDate(b);
  if (end < start) throw new EcampError("usage", `Period ends before it starts: ${spec}`);
  return { start, end, description: desc.join("=") || "Lager" };
}
var campColumns = [
  { key: "id", header: "ID" },
  { key: "shortTitle", header: "SHORT" },
  { key: "title", header: "TITLE" },
  { key: "motto", header: "MOTTO" }
];
function registerCamp(program2) {
  const camp = program2.command("camp").alias("camps").description("Lager: list, show, create, copy, update, delete, collaborators");
  examples(
    camp.command("list").alias("ls").description("List your camps (or templates with --prototypes)").option("--prototypes", "list camp templates (Vorlagen) instead").option("--with-periods", "include periods (one extra request per camp)").action(
      action(async (_a, o, g) => {
        const client = await getClient(g);
        const camps = o.prototypes ? await listPrototypes(client) : await listMyCamps(client);
        let rows = camps;
        if (o.withPeriods) {
          rows = await Promise.all(camps.map(async (c3) => ({ ...c3, periods: await listPeriods(client, c3) })));
        }
        printList(rows, [
          ...campColumns,
          ...o.withPeriods ? [{ key: "periods", header: "PERIODS", get: (r) => r.periods.map((p) => `${p.start}..${p.end}`).join(", ") }] : []
        ], { empty: "No camps." });
      })
    ),
    ["ecamp camp list", 'ecamp camp list --json | jq -r ".[].title"', "ecamp camp list --prototypes"]
  );
  camp.command("show [camp]").description("Show camp details (Lagerdaten)").addOption(campOption()).action(
    action(async ([ref], o, g) => {
      const client = await getClient(g);
      const c3 = await resolveCamp(client, ref ?? o.camp);
      const periods = await listPeriods(client, c3);
      printObject({ ...c3, periods });
    })
  );
  examples(
    camp.command("describe [camp]").description("Compact overview of a whole camp (periods, people, categories, programme per day); fits an LLM context").addOption(campOption()).option("--content", "include activity content (Programm, Sicherheits\xFCberlegungen, ...), as plain text").option("--max-chars <n>", "truncate each content text to n characters", "400").action(
      action(async ([ref], o, g) => {
        const client = await getClient(g);
        const c3 = await resolveCamp(client, ref ?? o.camp);
        const d = await describeCamp(client, c3, { content: !!o.content, maxChars: Number(o.maxChars) });
        if (out.json) process.stdout.write(JSON.stringify(d.json, null, 2) + "\n");
        else process.stdout.write(d.text);
      })
    ),
    ['ecamp camp describe "SoLa 26"', "ecamp camp describe --content --json > camp.json"]
  );
  camp.command("use [camp]").description("Set the default camp for this profile (used when --camp is omitted); --clear to unset").option("--clear", "unset the default camp").action(
    action(async ([ref], o, g) => {
      const client = await getClient(g);
      if (o.clear) {
        setDefaultCamp(client.profileName, void 0);
        return printResult("Default camp cleared", { ok: true, defaultCamp: null });
      }
      if (!ref) throw new EcampError("usage", "Which camp? ecamp camp use <camp>");
      const c3 = await resolveCamp(client, ref);
      setDefaultCamp(client.profileName, c3.id);
      printResult(`Default camp: ${campLabel(c3)} (${c3.id})`, { ok: true, defaultCamp: c3.id, title: c3.title });
    })
  );
  examples(
    addCampFieldOptions(
      camp.command("create <title>").description("Create a camp (Lager erstellen) with one or more periods (Lagerabschnitte)").requiredOption("-p, --period <start..end[=description]>", "period, repeatable", collect).option("-t, --template <camp>", "copy categories, progress labels, material lists and checklists from a template (Vorlage) or another camp")
    ).action(
      action(async ([title], o, g) => {
        const client = await getClient(g);
        const periods = o.period.map(parsePeriodSpec);
        const body = { title, periods, ...campFieldsFrom(o) };
        body.shortTitle ??= null;
        body.printYSLogoOnPicasso ??= false;
        if (o.template) {
          const tpl = await resolveTemplate(client, o.template);
          if (tpl.title !== o.template) info(`Using template "${campLabel(tpl)}" (${tpl.id})`);
          body.campPrototype = campIri(client, tpl);
        }
        const created = await client.post("camps", body);
        if (reportDryRun(client)) return;
        const c3 = toCamp(created);
        printResult(`Created camp ${c3.title} (${c3.id})`, c3);
      })
    ),
    [
      'ecamp camp create "Sommerlager 2026" --short-title "SoLa 26" -p 2026-07-11..2026-07-18=Hauptlager',
      'ecamp camp create "HeLa 27" -p 9.10.2027..16.10.2027 --template "J+S Lager ab 2027"   # Vorlage, see camp list --prototypes',
      'ecamp camp create "Test" -p 2026-08-01..2026-08-02 --dry-run --json'
    ]
  );
  examples(
    camp.command("copy <source> <title>").description("Copy a whole camp incl. all activities, content and schedule, shifted to a new start date").requiredOption("-s, --start <date>", "start date of the new camp (periods keep their relative offsets)").option("--short-title <s>", "short title of the new camp").option("--no-schedule", "copy activities but do not schedule them").action(
      action(async ([src, title], o, g) => {
        const client = await getClient(g);
        const source = await resolveCamp(client, src);
        const result = await copyCamp(client, source, title, {
          start: parseDate(o.start),
          shortTitle: o.shortTitle,
          schedule: o.schedule !== false
        });
        if (reportDryRun(client)) return;
        printResult(`Copied ${campLabel(source)} -> ${result.camp.title} (${result.camp.id}): ${result.activities} activities, ${result.scheduleEntries} schedule entries`, {
          ...result.camp,
          copiedActivities: result.activities,
          copiedScheduleEntries: result.scheduleEntries
        });
      })
    ),
    ['ecamp camp copy "SoLa 25" "Sommerlager 2026" --start 2026-07-11 --short-title "SoLa 26"']
  );
  examples(
    addCampFieldOptions(camp.command("update [camp]").description("Update camp details").addOption(campOption()).option("--title <s>", "Titel")).action(
      action(async ([ref], o, g) => {
        const client = await getClient(g);
        const c3 = await resolveCamp(client, ref ?? o.camp);
        const body = campFieldsFrom(o);
        if (!Object.keys(body).length) throw new EcampError("usage", 'Nothing to update (pass e.g. --motto "...")');
        const res = await client.patch(`camps/${c3.id}`, body);
        if (reportDryRun(client)) return;
        const nc = toCamp(res);
        printResult(`Updated ${campLabel(nc)}`, nc);
      })
    ),
    ['ecamp camp update "SoLa 26" --motto "Zeitreise" --address-city Gstaad', 'ecamp camp update --address-city ""   # clear a field']
  );
  camp.command("delete <camp>").alias("rm").description("Delete a camp with everything in it (asks for confirmation; --yes for scripts)").action(
    action(async ([ref], _o, g) => {
      const client = await getClient(g);
      const c3 = await resolveCamp(client, ref);
      if (!client.dryRun) await confirm(`Delete camp "${campLabel(c3)}" (${c3.id}) and ALL its content?`, g.yes);
      await client.delete(`camps/${c3.id}`);
      if (reportDryRun(client)) return;
      if (client.info.defaultCamp === c3.id) setDefaultCamp(client.profileName, void 0);
      printResult(`Deleted camp ${campLabel(c3)}`, { ok: true, deleted: c3.id });
    })
  );
  registerCollaborators(camp);
}
async function resolveTemplate(client, ref) {
  const protos = await listPrototypes(client);
  try {
    return pickOne(ref, protos, "template", [(c3) => c3.title, (c3) => c3.shortTitle], campLabel, (c3) => c3.id);
  } catch (e) {
    if (!(e instanceof EcampError) || e.code !== "not_found") throw e;
    return resolveCamp(client, ref);
  }
}
async function copyCamp(client, source, title, opts) {
  const srcPeriods = await listPeriods(client, source);
  if (!srcPeriods.length) throw new EcampError("validation", "Source camp has no periods");
  const shiftDays = Math.round((Date.parse(opts.start) - Date.parse(srcPeriods[0].start)) / 864e5);
  const shift = (d) => {
    const x = /* @__PURE__ */ new Date(`${d}T00:00:00Z`);
    x.setUTCDate(x.getUTCDate() + shiftDays);
    return x.toISOString().slice(0, 10);
  };
  const created = await client.post("camps", {
    title,
    shortTitle: opts.shortTitle ?? null,
    motto: source.motto,
    printYSLogoOnPicasso: source.printYSLogoOnPicasso,
    campPrototype: campIri(client, source),
    periods: srcPeriods.map((p) => ({ description: p.description, start: shift(p.start), end: shift(p.end) })),
    ...Object.fromEntries(
      ["addressName", "addressStreet", "addressZipcode", "addressCity", "organizer", "kind", "coachName", "courseNumber", "courseKind", "trainingAdvisorName"].map((k) => [k, source[k]])
    )
  });
  const camp = toCamp(created);
  const newPeriods = client.dryRun ? srcPeriods.map((p, i) => ({ ...p, id: `dryrun-period-${i + 1}` })) : (await client.list("periods", { camp: campIri(client, camp) })).map(toPeriod).sort((a, b) => a.start.localeCompare(b.start));
  const periodMap = new Map(srcPeriods.map((p, i) => [p.id, newPeriods[i]?.id]));
  const srcCats = await listCategories(client, source);
  const newCats = client.dryRun ? srcCats : await listCategories(client, camp);
  const catMap = new Map(srcCats.map((c3) => [c3.id, newCats.find((n) => n.short === c3.short && n.name === c3.name)?.id]));
  const acts = await listActivities(client, source);
  let entries = 0;
  for (const a of acts) {
    const cat = a.categoryId ? catMap.get(a.categoryId) : void 0;
    if (!cat) {
      info(`skipping "${a.title}": no matching category in the copy`);
      continue;
    }
    const scheduleEntries = opts.schedule ? a.scheduleEntries.filter((s) => s.periodId && periodMap.get(s.periodId)).map((s) => {
      const mins = shiftDays * 24 * 60;
      return {
        period: client.iri(`periods/${periodMap.get(s.periodId)}`),
        start: addMinutes(s.start, mins),
        end: addMinutes(s.end, mins)
      };
    }) : [];
    if (!scheduleEntries.length) {
      scheduleEntries.push({
        period: client.iri(`periods/${newPeriods[0].id}`),
        start: `${newPeriods[0].start}T00:00:00+00:00`,
        end: `${newPeriods[0].start}T01:00:00+00:00`
      });
    }
    entries += scheduleEntries.length;
    await client.post("activities", {
      title: a.title,
      location: a.location,
      category: client.iri(`categories/${cat}`),
      copyActivitySource: client.iri(`activities/${a.id}`),
      scheduleEntries
    });
  }
  return { camp, activities: acts.length, scheduleEntries: entries };
}
function registerCollaborators(camp) {
  const col = camp.command("collaborator").alias("collab").alias("team").description("Lagerteam: list, invite, change role, remove");
  col.command("list").alias("ls").description("List collaborators with role and status").addOption(campOption()).option("--all", "include inactive collaborators").action(
    action(async (_a, o, g) => {
      const client = await getClient(g);
      const c3 = await resolveCamp(client, o.camp);
      let cs = await listCollaborators(client, c3);
      if (!o.all) cs = cs.filter((x) => x.status !== "inactive");
      printList(cs, [
        { key: "id", header: "ID" },
        { key: "name", header: "NAME", get: (r) => r.name ?? r.inviteEmail },
        { key: "abbreviation", header: "ABBR" },
        { key: "role", header: "ROLE" },
        { key: "status", header: "STATUS" }
      ]);
    })
  );
  examples(
    col.command("invite <email>").description("Invite someone by e-mail (eCamp sends the invitation mail)").addOption(campOption()).option("-r, --role <role>", "manager (Lagerleitung), member (Leiter*in) or guest (Gast)", "member").option("--abbreviation <s>", "K\xFCrzel shown in the schedule").option("--color <hex>", "colour, e.g. #4caf50").action(
      action(async ([email], o, g) => {
        const client = await getClient(g);
        const c3 = await resolveCamp(client, o.camp);
        const role = checkRole(o.role);
        const existing = (await listCollaborators(client, c3)).find(
          (x) => x.inviteEmail?.toLowerCase() === String(email).toLowerCase()
        );
        if (existing && existing.status !== "inactive") {
          return printResult(`${email} is already ${existing.status} as ${existing.role}`, existing);
        }
        const res = await client.post("camp_collaborations", {
          camp: campIri(client, c3),
          inviteEmail: email,
          role,
          ...o.abbreviation !== void 0 && { abbreviation: o.abbreviation },
          ...o.color !== void 0 && { color: o.color }
        });
        if (reportDryRun(client)) return;
        const r = toCollaborator(res);
        printResult(`Invited ${email} as ${r.role}`, r);
      })
    ),
    ['ecamp camp team invite leiter@example.com --role member -c "SoLa 26"']
  );
  col.command("update <collaborator>").description('Change role, K\xFCrzel or colour (collaborator = id, name, e-mail, K\xFCrzel or "me")').addOption(campOption()).option("-r, --role <role>", "manager, member or guest").option("--abbreviation <s>", "K\xFCrzel").option("--color <hex>", "colour").action(
    action(async ([ref], o, g) => {
      const client = await getClient(g);
      const c3 = await resolveCamp(client, o.camp);
      const col2 = await resolveCollaborator(client, c3, ref);
      const body = {};
      if (o.role) body.role = checkRole(o.role);
      if (o.abbreviation !== void 0) body.abbreviation = o.abbreviation;
      if (o.color !== void 0) body.color = o.color;
      if (!Object.keys(body).length) throw new EcampError("usage", "Nothing to update");
      const res = await client.patch(`camp_collaborations/${col2.id}`, body);
      if (reportDryRun(client)) return;
      const r = toCollaborator(res);
      printResult(`Updated ${r.name ?? r.inviteEmail}`, r);
    })
  );
  col.command("remove <collaborator>").alias("rm").description("Remove from the camp: pending invitations are deleted, members are deactivated").addOption(campOption()).action(
    action(async ([ref], o, g) => {
      const client = await getClient(g);
      const c3 = await resolveCamp(client, o.camp);
      const col2 = await resolveCollaborator(client, c3, ref);
      const label = col2.name ?? col2.inviteEmail;
      if (!client.dryRun) await confirm(`Remove ${label} from ${campLabel(c3)}?`, g.yes);
      if (col2.status === "invited") await client.delete(`camp_collaborations/${col2.id}`);
      else await client.patch(`camp_collaborations/${col2.id}`, { status: "inactive" });
      if (reportDryRun(client)) return;
      printResult(`Removed ${label}`, { ok: true, removed: col2.id, status: col2.status === "invited" ? "deleted" : "inactive" });
    })
  );
  col.command("resend <collaborator>").description("Re-send the invitation mail").addOption(campOption()).action(
    action(async ([ref], o, g) => {
      const client = await getClient(g);
      const c3 = await resolveCamp(client, o.camp);
      const col2 = await resolveCollaborator(client, c3, ref);
      await client.patch(`camp_collaborations/${col2.id}/resend_invitation`, {});
      if (reportDryRun(client)) return;
      printResult(`Invitation re-sent to ${col2.inviteEmail ?? col2.name}`, { ok: true, id: col2.id });
    })
  );
}
function checkRole(r) {
  const map = { lagerleitung: "manager", leiter: "member", gast: "guest" };
  const role = map[r.toLowerCase()] ?? r.toLowerCase();
  if (!["manager", "member", "guest"].includes(role)) throw new EcampError("usage", `Invalid role "${r}" (manager, member, guest)`);
  return role;
}

// src/commands/program.ts
init_client();
init_errors();
init_model();
async function ctx(g, o) {
  const client = await getClient(g);
  const camp = await resolveCamp(client, o.camp);
  return { client, camp };
}
async function parseWhen(client, camp, spec, opts = {}) {
  const s = spec.trim();
  let m = s.match(/^(\d{1,3})\s+(\d{1,2}(?::\d{2})?)$/);
  if (m) {
    const { day, period: period2 } = await resolveDay(client, camp, m[1], opts.period);
    return { start: `${day.date}T${parseClock(m[2])}:00+00:00`, period: period2 };
  }
  m = s.match(/^(\d{1,2}(?::\d{2})?)$/);
  if (m) {
    if (!opts.day) throw new EcampError("usage", `"${spec}" has no day: use "DATE HH:MM", "DAYNUMBER HH:MM" or pass --day`);
    const { day, period: period2 } = await resolveDay(client, camp, opts.day, opts.period);
    return { start: `${day.date}T${parseClock(m[1])}:00+00:00`, period: period2 };
  }
  const start = parseDateTime(s);
  const date = start.slice(0, 10);
  const periods = opts.period ? [await resolvePeriod(client, camp, opts.period)] : await listPeriods(client, camp);
  const period = periods.find((p) => date >= p.start && date <= p.end);
  if (!period) {
    throw new EcampError("validation", `${date} is not inside any period of this camp`, {
      candidates: periods.map((p) => ({ id: p.id, label: periodLabel(p) }))
    });
  }
  return { start, period };
}
function endFrom(start, o, fallbackMinutes = 60) {
  if (o.end) {
    const e = String(o.end);
    if (/^\d{1,2}(:\d{2})?$/.test(e)) return `${start.slice(0, 10)}T${parseClock(e)}:00+00:00`;
    return parseDateTime(e);
  }
  return addMinutes(start, o.duration ? parseDuration(String(o.duration)) : fallbackMinutes);
}
function registerProgram(program2) {
  registerPeriods(program2);
  registerCategories(program2);
  registerActivities(program2);
  registerSchedule(program2);
}
function registerPeriods(program2) {
  const period = program2.command("period").alias("periods").description("Lagerabschnitte (periods) and their days");
  period.command("list").alias("ls").description("List periods").addOption(campOption()).action(
    action(async (_a, o, g) => {
      const { client, camp } = await ctx(g, o);
      const ps = await listPeriods(client, camp);
      printList(ps, [
        { key: "id", header: "ID" },
        { key: "description", header: "DESCRIPTION" },
        { key: "start", header: "START" },
        { key: "end", header: "END" }
      ]);
    })
  );
  examples(
    period.command("add <start..end>").description("Add a period, e.g. a Vorweekend").addOption(campOption()).option("-d, --description <s>", "Beschreibung", "Lager").action(
      action(async ([range], o, g) => {
        const { client, camp } = await ctx(g, o);
        const [a, b] = String(range).split("..");
        if (!b) throw new EcampError("usage", "Use START..END, e.g. 2026-07-11..2026-07-18");
        const res = await client.post("periods", {
          camp: campIri(client, camp),
          description: o.description,
          start: parseDate(a),
          end: parseDate(b),
          moveScheduleEntries: true
        });
        if (reportDryRun(client)) return;
        const p = toPeriod(res);
        printResult(`Added period ${periodLabel(p)} (${p.id})`, p);
      })
    ),
    ["ecamp period add 2026-05-30..2026-05-31 -d Vorweekend"]
  );
  examples(
    period.command("update <period>").description("Change description or dates. Moving the start moves the programme along (unless --keep-schedule)").addOption(campOption()).option("-d, --description <s>", "Beschreibung").option("--start <date>", "new start date").option("--end <date>", "new end date").option("--keep-schedule", "keep schedule entries at their dates instead of moving them with the start").action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o);
        const p = await resolvePeriod(client, camp, ref);
        const body = { moveScheduleEntries: !o.keepSchedule };
        if (o.description !== void 0) body.description = o.description;
        if (o.start) body.start = parseDate(o.start);
        if (o.end) body.end = parseDate(o.end);
        const res = await client.patch(`periods/${p.id}`, body);
        if (reportDryRun(client)) return;
        const np = toPeriod(res);
        printResult(`Updated period ${periodLabel(np)}`, np);
      })
    ),
    ["ecamp period update 1 --start 2026-07-12 --end 2026-07-19   # shift the whole camp by a day"]
  );
  period.command("delete <period>").alias("rm").description("Delete a period and its schedule entries").addOption(campOption()).action(
    action(async ([ref], o, g) => {
      const { client, camp } = await ctx(g, o);
      const p = await resolvePeriod(client, camp, ref);
      if (!client.dryRun) await confirm(`Delete period ${periodLabel(p)} and its schedule?`, g.yes);
      await client.delete(`periods/${p.id}`);
      if (reportDryRun(client)) return;
      printResult(`Deleted period ${periodLabel(p)}`, { ok: true, deleted: p.id });
    })
  );
  const day = program2.command("day").alias("days").description("Lagertage and Tagesverantwortliche (day responsibles)");
  day.command("list").alias("ls").description("List days of all periods (or --period)").addOption(campOption()).option("-p, --period <period>", "only this period").action(
    action(async (_a, o, g) => {
      const { client, camp } = await ctx(g, o);
      const periods = o.period ? [await resolvePeriod(client, camp, o.period)] : await listPeriods(client, camp);
      const cols = await listCollaborators(client, camp);
      const name = (id) => {
        const c3 = cols.find((x) => x.id === id);
        return c3?.abbreviation || c3?.name || id;
      };
      const rows = [];
      for (const p of periods) {
        for (const d of await listDays(client, p)) {
          rows.push({ ...d, weekday: weekday(d.date), period: p.description, responsibleNames: d.responsibles.map(name) });
        }
      }
      printList(rows, [
        { key: "id", header: "ID" },
        { key: "period", header: "PERIOD" },
        { key: "number", header: "DAY" },
        { key: "weekday", header: "" },
        { key: "date", header: "DATE" },
        { key: "responsibleNames", header: "RESPONSIBLE" }
      ]);
    })
  );
  examples(
    day.command("assign <day> <collaborator...>").description('Add Tagesverantwortliche (day = number, date or id; collaborator = name, e-mail, K\xFCrzel or "me")').addOption(campOption()).option("-p, --period <period>", "period for day numbers").action(
      action(async ([dayRef, refs], o, g) => {
        const { client, camp } = await ctx(g, o);
        const { day: d } = await resolveDay(client, camp, dayRef, o.period);
        const cols = await listCollaborators(client, camp);
        const added = [];
        for (const r of refs) {
          const c3 = await resolveCollaborator(client, camp, r, cols);
          if (d.responsibles.includes(c3.id)) continue;
          await client.post("day_responsibles", { day: client.iri(`days/${d.id}`), campCollaboration: client.iri(`camp_collaborations/${c3.id}`) });
          added.push(c3.id);
        }
        if (reportDryRun(client)) return;
        printResult(`Day ${d.number} (${d.date}): ${added.length} responsible(s) added`, { ok: true, dayId: d.id, added });
      })
    ),
    ['ecamp day assign 2 me "Bruce Wayne"', "ecamp day assign 2026-07-12 AB"]
  );
  day.command("unassign <day> <collaborator...>").description("Remove Tagesverantwortliche").addOption(campOption()).option("-p, --period <period>", "period for day numbers").action(
    action(async ([dayRef, refs], o, g) => {
      const { client, camp } = await ctx(g, o);
      const { day: d } = await resolveDay(client, camp, dayRef, o.period);
      const cols = await listCollaborators(client, camp);
      const drs = await client.list(`days/${d.id}/day_responsibles`);
      const removed = [];
      for (const r of refs) {
        const c3 = await resolveCollaborator(client, camp, r, cols);
        const dr = drs.find((x) => idFromIri(x._links?.campCollaboration?.href) === c3.id);
        if (!dr) continue;
        await client.delete(`day_responsibles/${dr.id}`);
        removed.push(c3.id);
      }
      if (reportDryRun(client)) return;
      printResult(`Day ${d.number}: ${removed.length} responsible(s) removed`, { ok: true, dayId: d.id, removed });
    })
  );
}
function registerCategories(program2) {
  const cat = program2.command("category").alias("categories").description("Blockkategorien (LS, LA, LP, ES, ...)");
  cat.command("list").alias("ls").addOption(campOption()).description("List categories").action(
    action(async (_a, o, g) => {
      const { client, camp } = await ctx(g, o);
      printList(await listCategories(client, camp), [
        { key: "id", header: "ID" },
        { key: "short", header: "SHORT" },
        { key: "name", header: "NAME" },
        { key: "color", header: "COLOR" },
        { key: "numberingStyle", header: "NUM" },
        { key: "preferredContentTypes", header: "CONTENT TYPES" }
      ]);
    })
  );
  const contentTypeOpt = (c3) => c3.option("--content-type <name>", "preferred content type (repeatable): Storyboard, Storycontext, SafetyConsiderations, Material, Notes, LAThematicArea, ...", collect);
  examples(
    contentTypeOpt(
      cat.command("create <short> <name>").description("Create a category").addOption(campOption()).option("--color <hex>", "colour", "#4DBB52").option("--numbering <style>", "numbering style: 1, a, A, i, I", "1").option("--copy-from <category>", "copy content template from a category (id) of any camp")
    ).action(
      action(async ([short, name], o, g) => {
        const { client, camp } = await ctx(g, o);
        const existing = (await listCategories(client, camp)).find((c4) => c4.short === short);
        if (existing) return printResult(`Category ${short} already exists`, existing);
        const types = await contentTypeIris(client, o.contentType ?? []);
        const res = await client.post("categories", {
          camp: campIri(client, camp),
          short,
          name,
          color: o.color,
          numberingStyle: o.numbering,
          preferredContentTypes: types,
          ...o.copyFrom ? { copyCategorySource: client.iri(`categories/${idFromIri(o.copyFrom)}`) } : {}
        });
        if (reportDryRun(client)) return;
        const c3 = toCategory(res);
        printResult(`Created category ${c3.short} ${c3.name}`, c3);
      })
    ),
    ['ecamp category create LP Lagerprogramm --color "#4DBB52" --content-type Storyboard --content-type SafetyConsiderations']
  );
  contentTypeOpt(
    cat.command("update <category>").description("Update a category").addOption(campOption()).option("--short <s>", "K\xFCrzel").option("--name <s>", "Name").option("--color <hex>", "colour").option("--numbering <style>", "numbering style")
  ).action(
    action(async ([ref], o, g) => {
      const { client, camp } = await ctx(g, o);
      const c3 = await resolveCategory(client, camp, ref);
      const body = {};
      for (const k of ["short", "name", "color"]) if (o[k] !== void 0) body[k] = o[k];
      if (o.numbering) body.numberingStyle = o.numbering;
      if (o.contentType) body.preferredContentTypes = await contentTypeIris(client, o.contentType);
      const res = await client.patch(`categories/${c3.id}`, body);
      if (reportDryRun(client)) return;
      const nc = toCategory(res);
      printResult(`Updated category ${nc.short}`, nc);
    })
  );
  cat.command("delete <category>").alias("rm").description("Delete a category (only possible without activities)").addOption(campOption()).action(
    action(async ([ref], o, g) => {
      const { client, camp } = await ctx(g, o);
      const c3 = await resolveCategory(client, camp, ref);
      if (!client.dryRun) await confirm(`Delete category ${c3.short} ${c3.name}?`, g.yes);
      await client.delete(`categories/${c3.id}`);
      if (reportDryRun(client)) return;
      printResult(`Deleted category ${c3.short}`, { ok: true, deleted: c3.id });
    })
  );
}
async function contentTypeIris(client, names) {
  if (!names.length) return [];
  const all = await client.list("content_types");
  return names.map((n) => {
    const hit = all.find((t) => String(t.name).toLowerCase() === n.toLowerCase() || t.id === n);
    if (!hit) {
      throw new EcampError("not_found", `Unknown content type "${n}"`, {
        candidates: all.map((t) => ({ id: String(t.id), label: String(t.name) }))
      });
    }
    return client.iri(`content_types/${hit.id}`);
  });
}
function entryRow(a, s, catShort, names) {
  return {
    id: s.id,
    activityId: a.id,
    number: s.number,
    dayNumber: s.dayNumber,
    date: s.start.slice(0, 10),
    weekday: weekday(s.start.slice(0, 10)),
    start: s.start,
    end: s.end,
    category: catShort ?? null,
    title: a.title,
    location: a.location || null,
    responsibles: names,
    progressLabel: a.progressLabel
  };
}
function registerActivities(program2) {
  const act = program2.command("activity").alias("activities").alias("block").description("Bl\xF6cke / Aktivit\xE4ten");
  examples(
    act.command("list").alias("ls").description("List activities with their schedule").addOption(campOption()).option("--category <category>", "only this category").action(
      action(async (_a, o, g) => {
        const { client, camp } = await ctx(g, o);
        let acts = await listActivities(client, camp);
        const cats = await listCategories(client, camp);
        if (o.category) {
          const c3 = await resolveCategory(client, camp, o.category, cats);
          acts = acts.filter((a) => a.categoryId === c3.id);
        }
        const cols = await listCollaborators(client, camp);
        const rows = acts.map((a) => ({
          ...a,
          category: cats.find((c3) => c3.id === a.categoryId)?.short ?? null,
          responsibleNames: a.responsibles.map((id) => {
            const c3 = cols.find((x) => x.id === id);
            return c3?.abbreviation || c3?.name || id;
          })
        }));
        rows.sort((x, y) => (x.scheduleEntries[0]?.start ?? "9").localeCompare(y.scheduleEntries[0]?.start ?? "9"));
        printList(rows, [
          { key: "id", header: "ID" },
          { key: "numbers", header: "NR", get: (r) => r.scheduleEntries.map((s) => s.number).join(",") },
          { key: "category", header: "CAT" },
          { key: "title", header: "TITLE" },
          { key: "when", header: "WHEN", get: (r) => r.scheduleEntries.map((s) => fmtDateTime(s.start)).join(", ") },
          { key: "responsibleNames", header: "RESPONSIBLE" },
          { key: "progressLabel", header: "PROGRESS" }
        ]);
      })
    ),
    ["ecamp activity list --category LS", 'ecamp activity list --json | jq ".[] | {title, n: .scheduleEntries | length}"']
  );
  examples(
    act.command("show <activity>").description("Show an activity with schedule, responsibles and content (activity = id, number like 2.3, or title)").addOption(campOption()).option("--raw", "include raw content node data").action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o);
        const a = await resolveActivity(client, camp, ref);
        const [cats, cols, nodes, mats] = await Promise.all([
          listCategories(client, camp),
          listCollaborators(client, camp),
          a.rootContentNodeId ? client.list("content_nodes", { root: client.iri(`content_node/column_layouts/${a.rootContentNodeId}`) }) : Promise.resolve([]),
          client.list("material_items", { camp: campIri(client, camp) })
        ]);
        const { toMaterialItem: toMaterialItem2 } = await Promise.resolve().then(() => (init_model(), model_exports));
        const materials = mats.map(toMaterialItem2);
        const contentNodes = nodes.map(toContentNode).sort((x, y) => (x.parentId ?? "").localeCompare(y.parentId ?? "") || x.position - y.position);
        const result = {
          ...a,
          category: cats.find((c3) => c3.id === a.categoryId)?.short ?? null,
          responsibleNames: a.responsibles.map((id) => cols.find((c3) => c3.id === id)?.name ?? id),
          content: contentNodes.filter((n) => !["column_layouts", "responsive_layouts"].includes(n.kind)).map((n) => ({
            id: n.id,
            type: n.type,
            kind: n.kind,
            instanceName: n.instanceName,
            slot: n.slot,
            position: n.position,
            text: contentNodeText(n, materials),
            ...o.raw || out.json ? { data: n.data } : {},
            ...n.kind === "material_nodes" ? { materialItems: materials.filter((m) => m.materialNodeId === n.id) } : {}
          }))
        };
        if (out.json) return printJson(result);
        printObject({
          id: a.id,
          title: a.title,
          category: result.category,
          location: a.location,
          progress: a.progressLabel,
          responsibles: result.responsibleNames.join(", "),
          schedule: a.scheduleEntries.map((s) => `${s.number} ${weekday(s.start.slice(0, 10))} ${fmtDateTime(s.start)}-${fmtTime(s.end)} [${s.id}]`).join("; ")
        });
        for (const c3 of result.content) {
          process.stdout.write(`
\u2014 ${c3.instanceName || c3.type} [${c3.kind}/${c3.id}]
`);
          process.stdout.write((c3.text ? c3.text : "(leer)") + "\n");
        }
      })
    ),
    ["ecamp activity show 2.3", 'ecamp activity show "Gel\xE4ndespiel" --json']
  );
  examples(
    act.command("create <title>").description("Create an activity and schedule it (eCamp needs at least one schedule entry)").addOption(campOption()).requiredOption("--category <category>", "Blockkategorie (short or name, e.g. LS)").requiredOption("--at <when>", 'start: "2026-07-12 14:00", "2 14:00" (day 2), or "14:00" with --day').option("--day <day>", "day number or date (with --at HH:MM)").option("-p, --period <period>", "period (for day numbers)").option("--duration <d>", "duration, e.g. 90m, 1h30 (default 1h)").option("--end <time>", "end time (HH:MM or full date/time) instead of --duration").option("-l, --location <s>", "Ort").option("-r, --responsible <collaborator>", "responsible (repeatable)", collect).option("--progress <label>", 'progress label (e.g. "In Planung")').option("--copy-from <activity>", "copy content from another activity (id, any camp you can read)").action(
      action(async ([title], o, g) => {
        const { client, camp } = await ctx(g, o);
        const a = await createActivity(client, camp, {
          title,
          category: o.category,
          at: o.at,
          day: o.day,
          period: o.period,
          duration: o.duration,
          end: o.end,
          location: o.location,
          responsibles: o.responsible,
          progress: o.progress,
          copyFrom: o.copyFrom
        });
        if (reportDryRun(client)) return;
        printResult(`Created ${activityLabel(a)} (${a.id})`, a);
      })
    ),
    [
      'ecamp activity create "Morgensport" --category ES --at "2 07:30" --duration 30m',
      'ecamp activity create "Postenlauf" --category LS --at "2026-07-13 14:00" --end 17:00 -l Wald -r me -r AB'
    ]
  );
  act.command("update <activity>").description("Change title, location, category or progress label").addOption(campOption()).option("--title <s>", "Titel").option("-l, --location <s>", "Ort").option("--category <category>", "Blockkategorie").option("--progress <label>", 'progress label ("" to clear)').action(
    action(async ([ref], o, g) => {
      const { client, camp } = await ctx(g, o);
      const a = await resolveActivity(client, camp, ref);
      const body = {};
      if (o.title !== void 0) body.title = o.title;
      if (o.location !== void 0) body.location = o.location;
      if (o.category) body.category = client.iri(`categories/${(await resolveCategory(client, camp, o.category)).id}`);
      if (o.progress !== void 0) {
        body.progressLabel = o.progress === "" ? null : client.iri(`activity_progress_labels/${(await resolveProgressLabel(client, camp, o.progress)).id}`);
      }
      if (!Object.keys(body).length) throw new EcampError("usage", "Nothing to update");
      const res = await client.patch(`activities/${a.id}`, body);
      if (reportDryRun(client)) return;
      const na = toActivity(res);
      printResult(`Updated ${na.title}`, na);
    })
  );
  act.command("delete <activity>").alias("rm").description("Delete an activity with all its schedule entries and content").addOption(campOption()).action(
    action(async ([ref], o, g) => {
      const { client, camp } = await ctx(g, o);
      const a = await resolveActivity(client, camp, ref);
      if (!client.dryRun) await confirm(`Delete activity "${activityLabel(a)}"?`, g.yes);
      await client.delete(`activities/${a.id}`);
      if (reportDryRun(client)) return;
      printResult(`Deleted ${a.title}`, { ok: true, deleted: a.id });
    })
  );
  act.command("assign <activity> <collaborator...>").description("Add responsibles (Verantwortliche) to an activity").addOption(campOption()).action(
    action(async ([ref, refs], o, g) => {
      const { client, camp } = await ctx(g, o);
      const a = await resolveActivity(client, camp, ref);
      const cols = await listCollaborators(client, camp);
      const added = [];
      for (const r of refs) {
        const c3 = await resolveCollaborator(client, camp, r, cols);
        if (a.responsibles.includes(c3.id)) continue;
        await client.post("activity_responsibles", { activity: client.iri(`activities/${a.id}`), campCollaboration: client.iri(`camp_collaborations/${c3.id}`) });
        added.push(c3.id);
      }
      if (reportDryRun(client)) return;
      printResult(`${a.title}: ${added.length} responsible(s) added`, { ok: true, activityId: a.id, added });
    })
  );
  act.command("unassign <activity> <collaborator...>").description("Remove responsibles from an activity").addOption(campOption()).action(
    action(async ([ref, refs], o, g) => {
      const { client, camp } = await ctx(g, o);
      const a = await resolveActivity(client, camp, ref);
      const cols = await listCollaborators(client, camp);
      const ars = await client.list("activity_responsibles", { activity: client.iri(`activities/${a.id}`) });
      const removed = [];
      for (const r of refs) {
        const c3 = await resolveCollaborator(client, camp, r, cols);
        const ar = ars.find((x) => idFromIri(x._links?.campCollaboration?.href) === c3.id);
        if (!ar) continue;
        await client.delete(`activity_responsibles/${ar.id}`);
        removed.push(c3.id);
      }
      if (reportDryRun(client)) return;
      printResult(`${a.title}: ${removed.length} responsible(s) removed`, { ok: true, activityId: a.id, removed });
    })
  );
  const pl = act.command("progress-label").alias("labels").description("Bearbeitungsstand labels");
  pl.command("list").alias("ls").addOption(campOption()).action(
    action(async (_a, o, g) => {
      const { client, camp } = await ctx(g, o);
      printList(await listProgressLabels(client, camp), [
        { key: "id", header: "ID" },
        { key: "position", header: "POS" },
        { key: "title", header: "TITLE" }
      ]);
    })
  );
  pl.command("create <title>").addOption(campOption()).option("--position <n>", "position", "99").action(
    action(async ([title], o, g) => {
      const { client, camp } = await ctx(g, o);
      const res = await client.post("activity_progress_labels", { camp: campIri(client, camp), title, position: Number(o.position) });
      if (reportDryRun(client)) return;
      printResult(`Created label ${title}`, { id: res.id, title });
    })
  );
  pl.command("delete <label>").alias("rm").addOption(campOption()).action(
    action(async ([ref], o, g) => {
      const { client, camp } = await ctx(g, o);
      const l = await resolveProgressLabel(client, camp, ref);
      if (!client.dryRun) await confirm(`Delete progress label ${l.title}?`, g.yes);
      await client.delete(`activity_progress_labels/${l.id}`);
      if (reportDryRun(client)) return;
      printResult(`Deleted label ${l.title}`, { ok: true, deleted: l.id });
    })
  );
}
async function createActivity(client, camp, i) {
  const cat = await resolveCategory(client, camp, i.category);
  const when = await parseWhen(client, camp, i.at, { day: i.day, period: i.period });
  const end = endFrom(when.start, { end: i.end, duration: i.duration });
  if (end <= when.start) throw new EcampError("usage", "End must be after start");
  const body = {
    title: i.title,
    location: i.location ?? "",
    category: client.iri(`categories/${cat.id}`),
    scheduleEntries: [{ period: client.iri(`periods/${when.period.id}`), start: when.start, end }]
  };
  if (i.progress) body.progressLabel = client.iri(`activity_progress_labels/${(await resolveProgressLabel(client, camp, i.progress)).id}`);
  if (i.copyFrom) body.copyActivitySource = client.iri(`activities/${idFromIri(i.copyFrom)}`);
  const res = await client.post("activities", body);
  const a = toActivity(res);
  if (i.responsibles?.length) {
    const cols = await listCollaborators(client, camp);
    for (const r of i.responsibles) {
      const c3 = await resolveCollaborator(client, camp, r, cols);
      await client.post("activity_responsibles", { activity: client.iri(`activities/${a.id}`), campCollaboration: client.iri(`camp_collaborations/${c3.id}`) });
      a.responsibles.push(c3.id);
    }
  }
  return a;
}
async function resolveEntry(client, camp, ref) {
  const acts = await listActivities(client, camp);
  for (const a of acts) {
    const e = a.scheduleEntries.find((s) => s.id === ref || s.number === ref);
    if (e) return { entry: e, activity: a };
  }
  throw new EcampError("not_found", `No schedule entry "${ref}" (use the id or a number like 2.3)`);
}
function registerSchedule(program2) {
  const sch = program2.command("schedule").alias("programm").description("Programm / schedule entries (Tagesprogramm)");
  examples(
    sch.command("list").alias("ls").description("List the programme, per day or for the whole camp").addOption(campOption()).option("-d, --day <day>", "day number or date").option("-p, --period <period>", "period").action(
      action(async (_a, o, g) => {
        const { client, camp } = await ctx(g, o);
        const [acts, cats, cols] = await Promise.all([listActivities(client, camp), listCategories(client, camp), listCollaborators(client, camp)]);
        let dayId;
        let periodId;
        if (o.day) dayId = (await resolveDay(client, camp, o.day, o.period)).day.id;
        else if (o.period) periodId = (await resolvePeriod(client, camp, o.period)).id;
        const rows = acts.flatMap(
          (a) => a.scheduleEntries.map(
            (s) => entryRow(
              a,
              s,
              cats.find((c3) => c3.id === a.categoryId)?.short,
              a.responsibles.map((id) => {
                const c3 = cols.find((x) => x.id === id);
                return c3?.abbreviation || c3?.name || id;
              })
            )
          )
        ).filter((r) => {
          const s = acts.find((a) => a.id === r.activityId).scheduleEntries.find((x) => x.id === r.id);
          return (!dayId || s.dayId === dayId) && (!periodId || s.periodId === periodId);
        }).sort((x, y) => x.start.localeCompare(y.start));
        printList(rows, [
          { key: "id", header: "ID" },
          { key: "number", header: "NR" },
          { key: "day", header: "DAY", get: (r) => `${r.weekday} ${r.date}` },
          { key: "time", header: "TIME", get: (r) => `${fmtTime(r.start)}-${fmtTime(r.end)}` },
          { key: "category", header: "CAT" },
          { key: "title", header: "TITLE" },
          { key: "location", header: "LOCATION" },
          { key: "responsibles", header: "RESPONSIBLE" }
        ], { empty: "No programme yet." });
      })
    ),
    ["ecamp schedule list --day 2", "ecamp schedule list --day 2026-07-13 --json"]
  );
  examples(
    sch.command("add <activity>").description("Schedule an existing activity (again), e.g. a second Morgensport").addOption(campOption()).requiredOption("--at <when>", 'start: "2026-07-12 14:00", "2 14:00", or "14:00" with --day').option("--day <day>", "day number or date").option("-p, --period <period>", "period").option("--duration <d>", "duration (default: same as the first entry, else 1h)").option("--end <time>", "end time").action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o);
        const a = await resolveActivity(client, camp, ref);
        const when = await parseWhen(client, camp, o.at, { day: o.day, period: o.period });
        const first = a.scheduleEntries[0];
        const fallback = first ? minutesBetween(first.start, first.end) : 60;
        const end = endFrom(when.start, o, fallback);
        const res = await client.post("schedule_entries", {
          activity: client.iri(`activities/${a.id}`),
          period: client.iri(`periods/${when.period.id}`),
          start: when.start,
          end
        });
        if (reportDryRun(client)) return;
        const s = toScheduleEntry(res);
        printResult(`Scheduled ${a.title} ${fmtDateTime(s.start)}-${fmtTime(s.end)} (${s.number ?? s.id})`, s);
      })
    ),
    ['ecamp schedule add Morgensport --at "3 07:30"']
  );
  examples(
    sch.command("move <entry>").description("Move a schedule entry (entry = id or number like 2.3); keeps the duration unless --duration/--end").addOption(campOption()).option("--at <when>", "new start").option("--day <day>", "day (with --at HH:MM, or alone to keep the time)").option("-p, --period <period>", "period").option("--duration <d>", "new duration").option("--end <time>", "new end").action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o);
        const { entry, activity } = await resolveEntry(client, camp, ref);
        let at = o.at;
        if (!at && o.day) at = fmtTime(entry.start);
        let start = entry.start;
        let periodId = entry.periodId;
        if (at) {
          const w = await parseWhen(client, camp, at, { day: o.day, period: o.period });
          start = w.start;
          periodId = w.period.id;
        }
        const end = o.end || o.duration ? endFrom(start, o) : addMinutes(start, minutesBetween(entry.start, entry.end));
        const res = await client.patch(`schedule_entries/${entry.id}`, {
          start,
          end,
          ...periodId !== entry.periodId && { period: client.iri(`periods/${periodId}`) }
        });
        if (reportDryRun(client)) return;
        const s = toScheduleEntry(res);
        printResult(`Moved ${activity.title} to ${fmtDateTime(s.start)}-${fmtTime(s.end)}`, s);
      })
    ),
    ['ecamp schedule move 2.3 --at "3 15:00"', "ecamp schedule move 2.3 --day 4   # same time, other day", "ecamp schedule move 2.3 --duration 2h"]
  );
  sch.command("delete <entry>").alias("rm").description("Remove a schedule entry (the activity stays if it has other entries)").addOption(campOption()).action(
    action(async ([ref], o, g) => {
      const { client, camp } = await ctx(g, o);
      const { entry, activity } = await resolveEntry(client, camp, ref);
      if (activity.scheduleEntries.length === 1) {
        throw new EcampError("validation", `"${activity.title}" has only this schedule entry; eCamp needs at least one`, {
          hint: `Delete the activity instead: ecamp activity delete ${activity.id}`
        });
      }
      if (!client.dryRun) await confirm(`Remove ${activity.title} at ${fmtDateTime(entry.start)}?`, g.yes);
      await client.delete(`schedule_entries/${entry.id}`);
      if (reportDryRun(client)) return;
      printResult(`Removed ${activity.title} at ${fmtDateTime(entry.start)}`, { ok: true, deleted: entry.id });
    })
  );
}

// src/commands/export.ts
var import_yaml = __toESM(require_dist(), 1);
import { writeFileSync as writeFileSync2 } from "node:fs";
init_errors();

// src/plan.ts
init_client();
init_errors();
import { randomUUID } from "node:crypto";
init_model();
var SKIP_KINDS = /* @__PURE__ */ new Set(["column_layouts", "responsive_layouts"]);
async function exportPlan(client, camp, opts) {
  const [periods, cats, cols, acts, mlists, labels] = await Promise.all([
    listPeriods(client, camp),
    listCategories(client, camp),
    listCollaborators(client, camp),
    listActivities(client, camp),
    listMaterialLists(client, camp),
    listProgressLabels(client, camp)
  ]);
  let nodesByRoot = /* @__PURE__ */ new Map();
  let materials = [];
  if (opts.content) {
    const lists = await Promise.all(periods.map((p) => client.list("content_nodes", { period: client.iri(`periods/${p.id}`) })));
    for (const r of lists.flat()) {
      const root = idFromIri(link(r, "root"));
      if (!root) continue;
      const arr = nodesByRoot.get(root) ?? [];
      if (!arr.some((x) => x.id === r.id)) arr.push(toContentNode(r));
      nodesByRoot.set(root, arr);
    }
    materials = (await client.list("material_items", { camp: campIri(client, camp) })).map(toMaterialItem);
  }
  const colName = (id) => {
    const c3 = cols.find((x) => x.id === id);
    return c3?.name || c3?.inviteEmail || c3?.abbreviation || id;
  };
  const listName = new Map(mlists.map((l) => [l.id, l.name]));
  const activities = acts.sort((a, b) => (a.scheduleEntries[0]?.start ?? "").localeCompare(b.scheduleEntries[0]?.start ?? "")).map((a) => {
    const pa = {
      title: a.title,
      category: cats.find((c3) => c3.id === a.categoryId)?.short ?? "",
      ...a.location && { location: a.location },
      ...a.progressLabel && { progress: a.progressLabel },
      ...a.responsibles.length && { responsibles: a.responsibles.map(colName) },
      schedule: a.scheduleEntries.sort((x, y) => x.start.localeCompare(y.start)).map((s) => ({
        start: `${s.start.slice(0, 10)} ${fmtTime(s.start)}`,
        end: s.end.slice(0, 10) === s.start.slice(0, 10) ? fmtTime(s.end) : `${s.end.slice(0, 10)} ${fmtTime(s.end)}`
      }))
    };
    if (opts.content && a.rootContentNodeId) {
      const content = {};
      const nodes = (nodesByRoot.get(a.rootContentNodeId) ?? []).filter((n) => !SKIP_KINDS.has(n.kind)).sort((x, y) => x.position - y.position);
      for (const n of nodes) {
        const key = n.instanceName || n.type;
        const d = n.data ?? {};
        if (n.kind === "single_texts") {
          const t = htmlToMarkdown(d.html);
          if (t) content[key] = t;
        } else if (n.kind === "storyboards") {
          const rows = Object.values(d.sections ?? {}).sort((x, y) => x.position - y.position).map((s) => ({
            ...s.column1 ? { time: String(s.column1) } : {},
            text: htmlToMarkdown(s.column2Html),
            ...s.column3 ? { responsible: String(s.column3) } : {}
          })).filter((r) => r.time || r.text || r.responsible);
          if (rows.length) content[key] = rows;
        } else if (n.kind === "multi_selects") {
          const on = Object.entries(d.options ?? {}).filter(([, v]) => v?.checked).map(([k]) => k);
          if (on.length) content[key] = on;
        } else if (n.kind === "material_nodes") {
          const items = materials.filter((m) => m.materialNodeId === n.id).map((m) => ({
            article: m.article,
            ...m.quantity !== null && { quantity: m.quantity },
            ...m.unit && { unit: m.unit },
            list: listName.get(m.materialListId) ?? void 0
          }));
          if (items.length) content[key] = items;
        }
      }
      if (Object.keys(content).length) pa.content = content;
    }
    return pa;
  });
  const dayResponsibles = [];
  for (const [pi, p] of periods.entries()) {
    for (const d of await listDays(client, p)) {
      if (d.responsibles.length) dayResponsibles.push({ period: pi + 1, day: d.number, who: d.responsibles.map(colName) });
    }
  }
  return {
    version: 1,
    camp: {
      title: camp.title,
      shortTitle: camp.shortTitle,
      motto: camp.motto,
      addressName: camp.addressName,
      addressStreet: camp.addressStreet,
      addressZipcode: camp.addressZipcode,
      addressCity: camp.addressCity,
      organizer: camp.organizer,
      kind: camp.kind
    },
    periods: periods.map((p) => ({ description: p.description, start: p.start, end: p.end })),
    categories: cats.map((c3) => ({ short: c3.short, name: c3.name, color: c3.color, numberingStyle: c3.numberingStyle, contentTypes: c3.preferredContentTypes })),
    materialLists: mlists.filter((l) => !l.personalForCollaboratorId).map((l) => l.name),
    ...labels.length && { progressLabels: labels.map((l) => l.title) },
    activities,
    ...dayResponsibles.length && { dayResponsibles }
  };
}
var bump = (o, k, n = 1) => o[k] = (o[k] ?? 0) + n;
function validatePlan(plan) {
  if (!plan || typeof plan !== "object" || Array.isArray(plan)) throw new EcampError("validation", "Plan must be an object");
  const p = plan;
  const errs = [];
  if (p.activities !== void 0 && !Array.isArray(p.activities)) errs.push({ propertyPath: "activities", message: "must be a list" });
  for (const [i, a] of (p.activities ?? []).entries()) {
    if (!a || typeof a !== "object") {
      errs.push({ propertyPath: `activities[${i}]`, message: "must be an object" });
      continue;
    }
    if (!a.title) errs.push({ propertyPath: `activities[${i}].title`, message: "required" });
    if (!a.category) errs.push({ propertyPath: `activities[${i}].category`, message: "required" });
    if (a.schedule !== void 0 && !Array.isArray(a.schedule)) errs.push({ propertyPath: `activities[${i}].schedule`, message: "must be a list" });
  }
  for (const [i, c3] of (p.categories ?? []).entries()) {
    if (!c3.short || !c3.name) errs.push({ propertyPath: `categories[${i}]`, message: "short and name are required" });
  }
  for (const [i, pr] of (p.periods ?? []).entries()) {
    if (!pr.start || !pr.end) errs.push({ propertyPath: `periods[${i}]`, message: "start and end are required" });
  }
  if (errs.length) throw new EcampError("validation", `Plan is invalid (${errs.length} problem${errs.length > 1 ? "s" : ""})`, { violations: errs });
  return p;
}
function checkPlanSchedule(plan, ctx3) {
  const errs = [];
  for (const [i, a] of (plan.activities ?? []).entries()) {
    for (const [j, e] of (a.schedule ?? []).entries()) {
      try {
        resolveEntry2(e, ctx3);
      } catch (err) {
        errs.push({ propertyPath: `activities[${i}].schedule[${j}] (${a.title})`, message: err.message });
      }
    }
  }
  if (errs.length) throw new EcampError("validation", `${errs.length} schedule entr${errs.length > 1 ? "ies do" : "y does"} not fit the camp`, { violations: errs, hint: "Check the dates, or use --shift-to <start date>" });
}
function planShiftDays(plan, target) {
  if (!target || !plan.periods?.[0]) return 0;
  return Math.round((Date.parse(parseDate(target)) - Date.parse(parseDate(String(plan.periods[0].start)))) / 864e5);
}
function shiftDate(date, days) {
  return dayDate(date, days + 1);
}
function resolveEntry2(e, ctx3) {
  let start;
  if (e.start) {
    start = parseDateTime(String(e.start));
    if (ctx3.shiftDays) start = addMinutes(start, ctx3.shiftDays * 1440);
  } else if (e.day !== void 0 || e.date) {
    if (!e.at) throw new EcampError("validation", 'schedule entry with day/date needs "at"');
    let date2;
    if (e.date) date2 = shiftDate(parseDate(String(e.date)), ctx3.shiftDays);
    else {
      const pi = e.period !== void 0 ? Number(e.period) - 1 : 0;
      const p = ctx3.periods[pi];
      if (!p) throw new EcampError("validation", `schedule entry: no period ${e.period}`);
      date2 = dayDate(p.start, Number(e.day));
    }
    start = `${date2}T${parseClock(String(e.at))}:00+00:00`;
  } else throw new EcampError("validation", "schedule entry needs start, or day/date + at");
  let end;
  if (e.end) {
    const s = String(e.end);
    end = /^\d{1,2}(:\d{2})?$/.test(s) ? `${start.slice(0, 10)}T${parseClock(s)}:00+00:00` : parseDateTime(s);
    if (e.start && !/^\d{1,2}(:\d{2})?$/.test(s) && ctx3.shiftDays) end = addMinutes(end, ctx3.shiftDays * 1440);
    if (end <= start) end = addMinutes(end, 1440);
  } else end = addMinutes(start, e.duration ? parseDuration(String(e.duration)) : 60);
  const date = start.slice(0, 10);
  const period = ctx3.periods.find((p) => date >= p.start && date <= p.end);
  if (!period) throw new EcampError("validation", `${date} is outside every period of the camp`);
  return { start, end, period };
}
async function findOrCreateContentNode(client, key, nodes, types, report) {
  const k = key.toLowerCase();
  const hit = nodes.find((n) => n.instanceName?.toLowerCase() === k) ?? nodes.find((n) => n.type.toLowerCase() === k && !SKIP_KINDS.has(n.kind));
  if (hit) return hit;
  const type = types.find((t) => String(t.name).toLowerCase() === k);
  if (!type) {
    report.warnings.push(`unknown content type "${key}" (known: ${types.map((t) => t.name).join(", ")})`);
    return void 0;
  }
  const responsive = nodes.find((n) => n.kind === "responsive_layouts");
  const root = nodes.find((n) => n.kind === "column_layouts" && !n.parentId) ?? nodes.find((n) => n.kind === "column_layouts");
  const parent = responsive ?? root;
  if (!parent) {
    report.warnings.push(`no layout to add "${key}" to`);
    return void 0;
  }
  let slot = "1";
  if (parent.kind === "responsive_layouts") slot = ["Storyboard", "Material"].includes(String(type.name)) ? "main" : "aside-top";
  else slot = parent.data?.columns?.[0]?.slot ?? "1";
  const siblings = nodes.filter((n) => n.parentId === parent.id && n.slot === slot);
  const contentNodesHref = link(type, "contentNodes") ?? "";
  const collection = contentNodesHref.split("?")[0];
  const res = await client.post(collection, {
    parent: parent.iri,
    slot,
    position: siblings.length ? Math.max(...siblings.map((s) => s.position)) + 1 : 0,
    contentType: client.iri(`content_types/${type.id}`)
  });
  bump(report.created, "contentNodes");
  const node = client.dryRun ? { id: String(res.id), type: String(type.name), kind: collection.split("/").pop(), parentId: parent.id, slot, position: 0, instanceName: null, data: null, iri: link(res, "self") } : toContentNode(res);
  nodes.push(node);
  return node;
}
async function applyContent(client, camp, node, value, deps) {
  const { report } = deps;
  const d = node.data ?? {};
  switch (node.kind) {
    case "single_texts": {
      const html = textToHtml(String(value ?? ""));
      if ((d.html ?? "") === html) return void bump(report.unchanged, "content");
      await client.patch(node.iri, { data: { html } });
      return void bump(report.updated, "content");
    }
    case "storyboards": {
      const rows = Array.isArray(value) ? value : [{ text: String(value ?? "") }];
      const old = d.sections ?? {};
      const oldRows = Object.values(old).sort((x, y) => x.position - y.position).map((s) => [String(s.column1 ?? ""), String(s.column2Html ?? ""), String(s.column3 ?? "")].join("\0"));
      const newRows = rows.map((r) => [String(r.time ?? ""), textToHtml(String(r.text ?? "")), String(r.responsible ?? "")].join("\0"));
      if (JSON.stringify(oldRows) === JSON.stringify(newRows)) return void bump(report.unchanged, "content");
      const sections = {};
      for (const id of Object.keys(old)) sections[id] = null;
      rows.forEach((r, i) => {
        sections[randomUUID()] = { column1: String(r.time ?? ""), column2Html: textToHtml(String(r.text ?? "")), column3: String(r.responsible ?? ""), position: i };
      });
      await client.patch(node.iri, { data: { sections } });
      return void bump(report.updated, "content");
    }
    case "multi_selects": {
      const want = new Set((Array.isArray(value) ? value : [value]).map((x) => String(x)));
      const opts = d.options ?? {};
      const known = Object.keys(opts);
      for (const w of want) if (!known.includes(w)) report.warnings.push(`${node.type}: unknown option "${w}" (known: ${known.join(", ")})`);
      const next = {};
      let changed = false;
      for (const k of known) {
        next[k] = { checked: want.has(k) };
        if (!!opts[k]?.checked !== want.has(k)) changed = true;
      }
      if (!changed) return void bump(report.unchanged, "content");
      await client.patch(node.iri, { data: { options: next } });
      return void bump(report.updated, "content");
    }
    case "material_nodes": {
      const items = Array.isArray(value) ? value : [];
      const existing = node.id.startsWith("dryrun") ? [] : (await client.list("material_items", { materialNode: node.iri })).map(toMaterialItem);
      const seen = /* @__PURE__ */ new Set();
      for (const it of items) {
        if (!it?.article) continue;
        const listNameWanted = it.list ?? deps.materialLists.find((l) => !l.personalForCollaboratorId)?.name ?? "Material";
        let list = deps.materialLists.find((l) => l.name.toLowerCase() === listNameWanted.toLowerCase());
        if (!list) {
          const res = await client.post("material_lists", { camp: campIri(client, camp), name: listNameWanted });
          list = client.dryRun ? { id: String(res.id), campId: camp.id, name: listNameWanted, itemCount: 0, personalForCollaboratorId: null } : toMaterialList(res);
          deps.materialLists.push(list);
          bump(report.created, "materialLists");
        }
        const match = existing.find((m) => m.article.toLowerCase() === it.article.toLowerCase() && !seen.has(m.id));
        const body = { article: it.article, quantity: it.quantity ?? null, unit: it.unit ?? null, materialList: client.iri(`material_lists/${list.id}`) };
        if (match) {
          seen.add(match.id);
          if (match.quantity === body.quantity && (match.unit ?? null) === body.unit && match.materialListId === list.id) {
            bump(report.unchanged, "materialItems");
            continue;
          }
          await client.patch(`material_items/${match.id}`, body);
          bump(report.updated, "materialItems");
        } else {
          await client.post("material_items", { ...body, materialNode: node.iri });
          bump(report.created, "materialItems");
        }
      }
      for (const m of existing) {
        if (seen.has(m.id)) continue;
        await client.delete(`material_items/${m.id}`);
        bump(report.deleted, "materialItems");
      }
      return;
    }
    default:
      report.warnings.push(`content "${node.type}" (${node.kind}) cannot be set from a plan`);
  }
}
async function importPlan(client, camp, plan, opts, createdCamp = false) {
  const report = {
    camp: { id: camp.id, title: camp.title, created: createdCamp },
    created: {},
    updated: {},
    deleted: {},
    unchanged: {},
    warnings: [],
    activities: []
  };
  const periods = createdCamp && client.dryRun ? (plan.periods ?? []).map((p, i) => ({ id: `dryrun-period-${i + 1}`, campId: camp.id, description: p.description ?? null, start: parseDate(String(p.start)), end: parseDate(String(p.end)) })) : await listPeriods(client, camp);
  if (!periods.length) throw new EcampError("validation", "Camp has no periods");
  const planPeriods = plan.periods ?? [];
  let shiftDays = 0;
  if (opts.shiftTo && planPeriods[0]) {
    shiftDays = Math.round((Date.parse(parseDate(opts.shiftTo)) - Date.parse(parseDate(String(planPeriods[0].start)))) / 864e5);
  }
  const ctx3 = { periods, planPeriods, shiftDays };
  checkPlanSchedule(plan, ctx3);
  let cats = createdCamp && client.dryRun ? [] : await listCategories(client, camp);
  for (const pc of plan.categories ?? []) {
    const ex = cats.find((c3) => c3.short === pc.short);
    if (ex) {
      bump(report.unchanged, "categories");
      continue;
    }
    const res = await client.post("categories", {
      camp: campIri(client, camp),
      short: pc.short,
      name: pc.name,
      color: pc.color ?? "#4DBB52",
      numberingStyle: pc.numberingStyle ?? "1",
      preferredContentTypes: await contentTypeIris(client, pc.contentTypes ?? [])
    });
    cats.push(client.dryRun ? { id: String(res.id), campId: camp.id, short: pc.short, name: pc.name, color: pc.color ?? "", numberingStyle: "1", preferredContentTypes: [] } : toCategory(res));
    bump(report.created, "categories");
  }
  const catFor = (ref) => {
    const c3 = cats.find((x) => x.short === ref) ?? cats.find((x) => x.name.toLowerCase() === ref.toLowerCase()) ?? cats.find((x) => x.short.toLowerCase() === ref.toLowerCase());
    if (!c3) throw new EcampError("validation", `Unknown category "${ref}" (camp has: ${cats.map((x) => x.short).join(", ")}). Add it under "categories:" in the plan.`);
    return c3;
  };
  const materialLists = createdCamp && client.dryRun ? [] : await listMaterialLists(client, camp);
  for (const name of plan.materialLists ?? []) {
    if (materialLists.some((l) => l.name.toLowerCase() === name.toLowerCase())) {
      bump(report.unchanged, "materialLists");
      continue;
    }
    const res = await client.post("material_lists", { camp: campIri(client, camp), name });
    materialLists.push(client.dryRun ? { id: String(res.id), campId: camp.id, name, itemCount: 0, personalForCollaboratorId: null } : toMaterialList(res));
    bump(report.created, "materialLists");
  }
  const cols = createdCamp && client.dryRun ? [] : await listCollaborators(client, camp);
  const labels = createdCamp && client.dryRun ? [] : await listProgressLabels(client, camp);
  for (const [i, title] of (plan.progressLabels ?? []).entries()) {
    if (labels.some((l) => l.title.toLowerCase() === title.toLowerCase())) {
      bump(report.unchanged, "progressLabels");
      continue;
    }
    const res = await client.post("activity_progress_labels", { camp: campIri(client, camp), title, position: labels.length + i + 1 });
    labels.push({ id: String(res.id), campId: camp.id, title, position: labels.length + 1 });
    bump(report.created, "progressLabels");
  }
  const types = plan.activities?.some((a) => a.content) && !opts.noContent ? await client.list("content_types") : [];
  const colIds = async (refs) => {
    const ids = [];
    for (const r of refs ?? []) {
      try {
        ids.push((await resolveCollaborator(client, camp, r, cols)).id);
      } catch (e) {
        report.warnings.push(`responsible "${r}": ${e.message}`);
      }
    }
    return ids;
  };
  let acts = createdCamp && client.dryRun ? [] : await listActivities(client, camp);
  const matched = /* @__PURE__ */ new Set();
  for (const pa of plan.activities ?? []) {
    const cat = catFor(pa.category);
    const entries = (pa.schedule ?? []).map((e) => resolveEntry2(e, ctx3));
    let act = acts.find((a) => !matched.has(a.id) && a.title === pa.title && a.categoryId === cat.id) ?? acts.find((a) => !matched.has(a.id) && a.title === pa.title);
    let action2 = "unchanged";
    const label = pa.progress ? labels.find((l) => l.title.toLowerCase() === String(pa.progress).toLowerCase()) : void 0;
    if (pa.progress && !label) report.warnings.push(`${pa.title}: unknown progress label "${pa.progress}"`);
    if (!act) {
      const first = entries[0] ?? resolveEntry2({ start: `${periods[0].start} 00:00`, duration: "60" }, { ...ctx3, shiftDays: 0 });
      if (!entries.length) report.warnings.push(`${pa.title}: no schedule in plan, placed at ${periods[0].start} 00:00`);
      const res = await client.post("activities", {
        title: pa.title,
        location: pa.location ?? "",
        category: client.iri(`categories/${cat.id}`),
        ...label && { progressLabel: client.iri(`activity_progress_labels/${label.id}`) },
        scheduleEntries: [{ period: client.iri(`periods/${first.period.id}`), start: first.start, end: first.end }]
      });
      act = client.dryRun ? { id: String(res.id), campId: camp.id, title: pa.title, location: pa.location ?? "", categoryId: cat.id, progressLabelId: null, progressLabel: null, rootContentNodeId: null, scheduleEntries: [{ id: "dryrun-entry", activityId: String(res.id), periodId: first.period.id, dayId: null, number: null, dayNumber: null, start: first.start, end: first.end, left: null, width: null }], responsibles: [] } : toActivity(res);
      acts.push(act);
      bump(report.created, "activities");
      bump(report.created, "scheduleEntries");
      action2 = "created";
    } else {
      const body = {};
      if (pa.location !== void 0 && pa.location !== act.location) body.location = pa.location;
      if (act.categoryId !== cat.id) body.category = client.iri(`categories/${cat.id}`);
      if (label && act.progressLabelId !== label.id) body.progressLabel = client.iri(`activity_progress_labels/${label.id}`);
      if (Object.keys(body).length) {
        await client.patch(`activities/${act.id}`, body);
        bump(report.updated, "activities");
        action2 = "updated";
      } else bump(report.unchanged, "activities");
    }
    matched.add(act.id);
    const have = [...act.scheduleEntries];
    const used = /* @__PURE__ */ new Set();
    for (const e of entries) {
      const ex = have.find((s) => !used.has(s.id) && s.start === e.start);
      if (ex) {
        used.add(ex.id);
        if (ex.end !== e.end) {
          await client.patch(`schedule_entries/${ex.id}`, { end: e.end });
          bump(report.updated, "scheduleEntries");
          if (action2 === "unchanged") action2 = "updated";
        } else if (action2 !== "created" || ex.id !== have[0]?.id) bump(report.unchanged, "scheduleEntries");
        continue;
      }
      await client.post("schedule_entries", {
        activity: client.iri(`activities/${act.id}`),
        period: client.iri(`periods/${e.period.id}`),
        start: e.start,
        end: e.end
      });
      bump(report.created, "scheduleEntries");
      if (action2 === "unchanged") action2 = "updated";
    }
    const stale = entries.length && !opts.pruneSchedule ? have.filter((s) => !used.has(s.id) && !s.id.startsWith("dryrun")) : [];
    if (stale.length) {
      report.warnings.push(
        `${pa.title}: ${stale.length} schedule entr${stale.length > 1 ? "ies" : "y"} in the camp not in the plan (${stale.map((s) => fmtTime(s.start) + " " + s.start.slice(0, 10)).join(", ")}); moved in the web app? Update the plan or use --prune-schedule`
      );
    }
    if (opts.pruneSchedule && entries.length) {
      for (const s of have) {
        if (used.has(s.id)) continue;
        await client.delete(`schedule_entries/${s.id}`);
        bump(report.deleted, "scheduleEntries");
        if (action2 === "unchanged") action2 = "updated";
      }
    }
    for (const id of await colIds(pa.responsibles)) {
      if (act.responsibles.includes(id)) continue;
      await client.post("activity_responsibles", { activity: client.iri(`activities/${act.id}`), campCollaboration: client.iri(`camp_collaborations/${id}`) });
      act.responsibles.push(id);
      bump(report.created, "responsibles");
      if (action2 === "unchanged") action2 = "updated";
    }
    if (pa.content && !opts.noContent) {
      let nodes = [];
      if (act.id.startsWith("dryrun")) {
        for (const [key, value] of Object.entries(pa.content)) {
          client.planned.push({ method: "CONTENT", path: `/api/activities/${act.id}#${key}`, body: value });
        }
        bump(report.created, "contentBlocks (preview)", Object.keys(pa.content).length);
      } else {
        const fresh = toActivity(await client.get(`activities/${act.id}`));
        if (fresh.rootContentNodeId) {
          const rootHref = link(await client.get(`activities/${act.id}`), "rootContentNode");
          nodes = (await client.list("content_nodes", { root: rootHref })).map(toContentNode);
        }
        for (const [key, value] of Object.entries(pa.content)) {
          const node = await findOrCreateContentNode(client, key, nodes, types, report);
          if (!node) continue;
          const before = { ...report.updated };
          await applyContent(client, camp, node, value, { materialLists, report });
          if (action2 === "unchanged" && JSON.stringify(before) !== JSON.stringify(report.updated)) action2 = "updated";
        }
      }
    }
    report.activities.push({ title: pa.title, id: act.id, action: action2 });
    log(`${action2}: ${pa.title}`);
  }
  if (opts.pruneActivities) {
    for (const a of acts) {
      if (matched.has(a.id)) continue;
      await client.delete(`activities/${a.id}`);
      bump(report.deleted, "activities");
    }
  }
  for (const dr of plan.dayResponsibles ?? []) {
    const pi = dr.period !== void 0 ? Number(dr.period) - 1 : 0;
    let date;
    if (dr.date) date = shiftDate(parseDate(String(dr.date)), shiftDays);
    else if (periods[pi]) date = dayDate(periods[pi].start, Number(dr.day));
    else {
      report.warnings.push(`dayResponsibles: no period ${dr.period}`);
      continue;
    }
    const period = periods.find((p) => date >= p.start && date <= p.end);
    if (!period || period.id.startsWith("dryrun")) {
      if (!period) report.warnings.push(`dayResponsibles: ${date} is outside the camp`);
      continue;
    }
    const day = (await listDays(client, period)).find((d) => d.date === date);
    if (!day) continue;
    for (const id of await colIds(dr.who)) {
      if (day.responsibles.includes(id)) {
        bump(report.unchanged, "dayResponsibles");
        continue;
      }
      await client.post("day_responsibles", { day: client.iri(`days/${day.id}`), campCollaboration: client.iri(`camp_collaborations/${id}`) });
      bump(report.created, "dayResponsibles");
    }
  }
  return report;
}

// src/commands/export.ts
var CONTENT_TYPES = {
  cover: "Cover",
  picasso: "Picasso",
  story: "Story",
  program: "Program",
  programm: "Program",
  toc: "Toc",
  activitylist: "ActivityList",
  safety: "SafetyConsiderations",
  safetyconsiderations: "SafetyConsiderations"
};
var emptyFilter = () => ({ period: null, category: [], day: [], responsible: [], progressLabel: [], activityCount: 0 });
function slug(s) {
  return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "ecamp";
}
async function buildPrintConfig(client, camp, o) {
  const campIri2 = client.iri(`camps/${camp.id}`);
  const periods = o.period ? [await resolvePeriod(client, camp, o.period)] : await listPeriods(client, camp);
  const pIris = periods.map((p) => client.iri(`periods/${p.id}`));
  let contents = [];
  let documentName = o.name ?? camp.shortTitle ?? camp.title;
  if (o.activity) {
    const a = await resolveActivity(client, camp, o.activity);
    const entry = a.scheduleEntries.find((s) => s.number === o.activity) ?? a.scheduleEntries[0];
    contents = [{ type: "Activity", options: { activity: client.iri(`activities/${a.id}`), scheduleEntry: entry ? client.iri(`schedule_entries/${entry.id}`) : null } }];
    documentName = o.name ?? a.title;
  } else {
    const wanted = (o.contents ?? "cover,picasso,story,program,toc").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    for (const w of wanted) {
      const type = CONTENT_TYPES[w];
      if (!type) throw new EcampError("usage", `Unknown print content "${w}" (${Object.keys(CONTENT_TYPES).join(", ")})`);
      switch (type) {
        case "Cover":
        case "Toc":
          contents.push({ type, options: {} });
          break;
        case "Picasso":
          contents.push({ type, options: { periods: pIris, orientation: "L", filter: emptyFilter() } });
          break;
        case "Story":
          for (const p of pIris) contents.push({ type, options: { periods: [p], contentType: "Storycontext", filter: emptyFilter() } });
          break;
        case "SafetyConsiderations":
          for (const p of pIris) contents.push({ type, options: { periods: [p], contentType: "SafetyConsiderations", filter: emptyFilter() } });
          break;
        case "Program":
          for (const p of pIris) contents.push({ type, options: { periods: [p], dayOverview: true, filter: emptyFilter() } });
          break;
        case "ActivityList":
          contents.push({ type, options: { periods: pIris, filter: emptyFilter() } });
          break;
      }
    }
  }
  return {
    language: o.lang ?? "de",
    documentName: slug(documentName),
    options: { pageNumbers: !!o.pageNumbers, pageSize: o.pageSize ?? "A4" },
    camp: campIri2,
    contents
  };
}
function csvEscape(v) {
  const s = v === null || v === void 0 ? "" : Array.isArray(v) ? v.join(", ") : String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function icsEscape(s) {
  return s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}
function icsFold(line) {
  const out2 = [];
  let l = line;
  while (Buffer.byteLength(l) > 74) {
    let n = 74;
    while (Buffer.byteLength(l.slice(0, n)) > 74) n--;
    out2.push(l.slice(0, n));
    l = " " + l.slice(n);
  }
  out2.push(l);
  return out2.join("\r\n");
}
async function scheduleRows(client, camp) {
  const [acts, cats, cols] = await Promise.all([listActivities(client, camp), listCategories(client, camp), listCollaborators(client, camp)]);
  return acts.flatMap(
    (a) => a.scheduleEntries.map((s) => ({
      id: s.id,
      activityId: a.id,
      number: s.number,
      date: s.start.slice(0, 10),
      start: s.start,
      end: s.end,
      category: cats.find((c3) => c3.id === a.categoryId)?.short ?? "",
      categoryName: cats.find((c3) => c3.id === a.categoryId)?.name ?? "",
      title: a.title,
      location: a.location,
      responsibles: a.responsibles.map((id) => cols.find((c3) => c3.id === id)?.name ?? id),
      progressLabel: a.progressLabel ?? ""
    }))
  ).sort((x, y) => x.start.localeCompare(y.start));
}
function writeOrPrint(data, file, what) {
  if (!file || file === "-") {
    process.stdout.write(data);
    return;
  }
  writeFileSync2(file, data);
  printResult(`Wrote ${what} to ${file}`, { ok: true, file, bytes: Buffer.byteLength(data) });
}
function registerExport(program2) {
  const exp = program2.command("export").description("Export: PDF (print service), CSV, iCal, JSON/YAML plan");
  examples(
    exp.command("pdf").description('Render a PDF with the instance print service (same as "Drucken" in the web app)').addOption(campOption()).option("-o, --output <file>", "output file (default: <camp>.pdf)").option("--contents <list>", "comma list: cover,picasso,story,program,safety,activitylist,toc", "cover,picasso,story,program,toc").option("-p, --period <period>", "only this period").option("-a, --activity <activity>", "print a single activity (Block) instead").option("--lang <lang>", "language: de, fr, it, en, rm, de-CH-scout", "de").option("--page-size <size>", "A4, A5 or A3", "A4").option("--page-numbers", "add page numbers").option("--config <json>", "raw print config JSON (overrides everything else)").action(
      action(async (_a, o, g) => {
        const client = await getClient(g);
        const camp = await resolveCamp(client, o.camp);
        const config = o.config ? JSON.parse(o.config) : await buildPrintConfig(client, camp, {
          contents: o.contents,
          period: o.period,
          activity: o.activity,
          lang: o.lang,
          pageSize: o.pageSize,
          pageNumbers: !!o.pageNumbers
        });
        const file = o.output ?? `${config.documentName}.pdf`;
        if (client.dryRun) {
          return printJson({ dryRun: true, printUrl: `${client.info.printUrl}/api/pdf`, config, output: file });
        }
        info(`Rendering PDF for ${campLabel(camp)} (this can take a minute)...`);
        const url = new URL(`${client.info.printUrl}/api/pdf`);
        url.searchParams.set("config", JSON.stringify(config));
        const res = await client.request("GET", url.toString(), {
          raw: true,
          accept: "application/pdf",
          timeoutMs: 3e5
        });
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.subarray(0, 4).toString() !== "%PDF") {
          const html = (res.headers.get("content-type") ?? "").includes("text/html");
          throw new EcampError("server", html ? `${client.info.url} has no server-side print service at ${client.info.printUrl}` : `Print service did not return a PDF (HTTP ${res.status})`, {
            hint: html ? "This instance renders PDFs in the browser only. Use the web app (Drucken), or export csv / ical / plan." : res.status === 503 ? "The print queue is full, retry in a minute" : void 0
          });
        }
        if (buf.length < 6e4 && buf.includes("Could not fetch")) {
          info("warning: the PDF may contain an error page from the print service");
        }
        writeOrPrint(buf, file, "PDF");
      })
    ),
    [
      'ecamp export pdf -c "SoLa 26"                      # Deckblatt, Picasso, Roter Faden, Programm, Inhaltsverzeichnis',
      "ecamp export pdf --contents picasso -o picasso.pdf",
      "ecamp export pdf --activity 2.3 -o block.pdf"
    ]
  );
  examples(
    exp.command("csv").description("Programme as CSV (one row per schedule entry)").addOption(campOption()).option("-o, --output <file>", "output file (default stdout)").option("--delimiter <c>", "field delimiter", ",").action(
      action(async (_a, o, g) => {
        const client = await getClient(g);
        const camp = await resolveCamp(client, o.camp);
        const rows = await scheduleRows(client, camp);
        const d = o.delimiter;
        const head = ["number", "date", "start", "end", "category", "title", "location", "responsibles", "progressLabel", "activityId", "scheduleEntryId"];
        const lines = [head.join(d)];
        for (const r of rows) {
          lines.push([r.number, r.date, fmtTime(r.start), fmtTime(r.end), r.category, r.title, r.location, r.responsibles, r.progressLabel, r.activityId, r.id].map(csvEscape).join(d));
        }
        writeOrPrint(lines.join("\n") + "\n", o.output, "CSV");
      })
    ),
    ["ecamp export csv -o programm.csv", 'ecamp export csv --delimiter ";" > excel.csv']
  );
  examples(
    exp.command("ical").alias("ics").description("Programme as an iCalendar file (import into Google/Apple/Outlook calendars)").addOption(campOption()).option("-o, --output <file>", "output file (default stdout)").option("--tz <zone>", "time zone for the events", "Europe/Zurich").option("--floating", "floating local times (no time zone)").action(
      action(async (_a, o, g) => {
        const client = await getClient(g);
        const camp = await resolveCamp(client, o.camp);
        const rows = await scheduleRows(client, camp);
        const host = new URL(client.info.url).hostname;
        const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
        const dt = (iso) => iso.slice(0, 16).replace(/[-:]/g, "") + "00";
        const tz = o.floating ? "" : `;TZID=${o.tz}`;
        const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//PfadiMH//ecamp-cli//DE", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${icsEscape(camp.title)}`];
        if (!o.floating) L.push(`X-WR-TIMEZONE:${o.tz}`);
        for (const r of rows) {
          const desc = [r.categoryName && `${r.category} ${r.categoryName}`, r.responsibles.length && `Verantwortlich: ${r.responsibles.join(", ")}`, `${client.info.url}/camps/${camp.id}`].filter(Boolean).join("\n");
          L.push(
            "BEGIN:VEVENT",
            `UID:${r.id}@${host}`,
            `DTSTAMP:${stamp}`,
            `DTSTART${tz}:${dt(r.start)}`,
            `DTEND${tz}:${dt(r.end)}`,
            `SUMMARY:${icsEscape(`${r.number ? r.number + " " : ""}${r.title}`)}`,
            ...r.location ? [`LOCATION:${icsEscape(r.location)}`] : [],
            `DESCRIPTION:${icsEscape(desc)}`,
            ...r.category ? [`CATEGORIES:${icsEscape(r.category)}`] : [],
            "END:VEVENT"
          );
        }
        L.push("END:VCALENDAR");
        writeOrPrint(L.map(icsFold).join("\r\n") + "\r\n", o.output, "iCal");
      })
    ),
    ["ecamp export ical -o sola.ics"]
  );
  examples(
    exp.command("plan").alias("json").description("Whole camp as a plan file (JSON or YAML) that `ecamp import` can apply to another camp").addOption(campOption()).option("-o, --output <file>", "output file (default stdout); .yaml/.yml writes YAML").option("--format <f>", "json or yaml (default: from the file name, else json)").option("--no-content", "leave out activity content").action(
      action(async (_a, o, g) => {
        const client = await getClient(g);
        const camp = await resolveCamp(client, o.camp);
        const plan = await exportPlan(client, camp, { content: o.content !== false });
        const file = o.output;
        const fmt = o.format ?? (file && /\.ya?ml$/i.test(file) ? "yaml" : "json");
        const text = fmt === "yaml" ? (0, import_yaml.stringify)(plan, { lineWidth: 0 }) : JSON.stringify(plan, null, 2) + "\n";
        if (!file && out.json && fmt === "json") return printJson(plan);
        writeOrPrint(text, file, "plan");
      })
    ),
    ['ecamp export plan -c "SoLa 25" -o sola25.yaml', "ecamp export json > camp.json"]
  );
}

// src/commands/misc.ts
var import_yaml2 = __toESM(require_dist(), 1);
import { readFileSync as readFileSync2 } from "node:fs";
init_errors();
init_model();
function readStructured(file) {
  let text;
  try {
    text = file === "-" ? readFileSync2(0, "utf8") : readFileSync2(file, "utf8");
  } catch (e) {
    throw new EcampError("usage", `Cannot read ${file}: ${e.message}`);
  }
  try {
    return /\.json$/i.test(file) ? JSON.parse(text) : (0, import_yaml2.parse)(text);
  } catch (e) {
    throw new EcampError("validation", `Cannot parse ${file}: ${e.message}`);
  }
}
function registerMisc(program2) {
  examples(
    program2.command("import <file>").description("Apply a plan file (YAML/JSON) to a camp: categories, activities, schedule, content, materials. Idempotent").addOption(campOption()).option("--create", "create a new camp from the plan's camp + periods instead of using --camp").option("--title <s>", "with --create: title of the new camp (default: plan camp.title)").option("--shift-to <date>", "move all plan dates so the first plan period starts on this date").option("--prune-schedule", "delete schedule entries of planned activities that are not in the plan").option("--prune-activities", "delete activities of the camp that are not in the plan (asks; --yes)").option("--no-content", "ignore activity content").addHelpText(
      "after",
      `
Plan format (YAML or JSON; full reference: docs/plan-format.md in the repo):
  categories:     [{short, name, color?, numberingStyle?, contentTypes?: [Storyboard, ...]}]   created if missing
  progressLabels: [title, ...]      materialLists: [name, ...]
  activities:
    - title, category (short or name; must exist in the camp or under categories:)
      location?, progress?, responsibles?: [name | e-mail | K\xFCrzel | me]
      schedule: [{start: "YYYY-MM-DD HH:MM", end: "HH:MM"} | {day: N, at: "HH:MM", duration: 90m, period?: N}]
      content?: {Storycontext: text, SafetyConsiderations: text, Notes: text,
                 Storyboard: [{time, text, responsible}], Material: [{article, quantity, unit, list}],
                 <multi-select type>: [optionKey, ...]}
  dayResponsibles: [{day: N | date: YYYY-MM-DD, who: [...]}]
Matching: activities by title, schedule entries by start time. Moved an entry in the web app or with
"schedule move"? Update the plan too, or the old time is added again (use --prune-schedule to sync exactly).`
    ).action(
      action(async ([file], o, g) => {
        const plan = validatePlan(readStructured(file));
        const client = await getClient(g);
        let camp;
        let created = false;
        if (o.create) {
          const title = o.title ?? plan.camp?.title;
          if (!title) throw new EcampError("usage", "--create needs a title (--title or camp.title in the plan)");
          if (!plan.periods?.length) throw new EcampError("validation", "--create needs periods in the plan");
          const shift = planShiftDays(plan, o.shiftTo);
          const sh = (d) => {
            const x = /* @__PURE__ */ new Date(`${parseDate(d)}T00:00:00Z`);
            x.setUTCDate(x.getUTCDate() + shift);
            return x.toISOString().slice(0, 10);
          };
          const future = plan.periods.map((p, i) => ({ id: `p${i}`, campId: "", description: p.description ?? null, start: sh(String(p.start)), end: sh(String(p.end)) }));
          checkPlanSchedule(plan, { periods: future, planPeriods: plan.periods, shiftDays: shift });
          const { title: _t, ...campFields } = plan.camp ?? {};
          void _t;
          const allowed = ["shortTitle", "motto", "addressName", "addressStreet", "addressZipcode", "addressCity", "organizer", "kind", "coachName", "courseNumber", "courseKind", "trainingAdvisorName"];
          const res = await client.post("camps", {
            title,
            printYSLogoOnPicasso: false,
            ...Object.fromEntries(Object.entries(campFields).filter(([k]) => allowed.includes(k))),
            periods: plan.periods.map((p) => ({ description: p.description ?? "Lager", start: sh(String(p.start)), end: sh(String(p.end)) }))
          });
          camp = toCamp(res);
          created = true;
          info(`${client.dryRun ? "Would create" : "Created"} camp ${camp.title} (${camp.id})`);
        } else {
          camp = await resolveCamp(client, o.camp);
        }
        if (o.pruneActivities && !client.dryRun) await confirm(`Delete all activities of "${campLabel(camp)}" that are not in ${file}?`, g.yes);
        const report = await importPlan(
          client,
          camp,
          plan,
          {
            shiftTo: o.shiftTo,
            pruneSchedule: !!o.pruneSchedule,
            pruneActivities: !!o.pruneActivities,
            noContent: o.content === false
          },
          created
        );
        const result = { ...report, ...client.dryRun && { dryRun: true, requests: client.planned } };
        if (out.json) return printJson(result);
        const fmt = (r) => Object.entries(r).map(([k, v]) => `${v} ${k}`).join(", ") || "-";
        process.stdout.write(
          `${client.dryRun ? "DRY RUN " : ""}${campLabel(camp)} (${camp.id})
  created:   ${fmt(report.created)}
  updated:   ${fmt(report.updated)}
  deleted:   ${fmt(report.deleted)}
  unchanged: ${fmt(report.unchanged)}
`
        );
        for (const w of report.warnings) process.stdout.write(`  warning: ${w}
`);
        if (client.dryRun) process.stdout.write(`  ${client.planned.length} write request(s) would be sent (add --json to see them)
`);
      })
    ),
    [
      'ecamp import programm.yaml -c "SoLa 26" --dry-run',
      'ecamp import programm.yaml -c "SoLa 26"',
      'ecamp export plan -c "SoLa 25" -o sola25.yaml && ecamp import sola25.yaml --create --title "SoLa 26" --shift-to 2026-07-11'
    ]
  );
  const api = program2.command("api").description("Raw API access (HAL JSON) for everything the commands do not cover");
  const raw = (method) => action(async ([path], o, g) => {
    const client = await getClient(g, { requireAuth: !o.anonymous });
    let body;
    if (o.data !== void 0) body = String(o.data).startsWith("@") ? readStructured(String(o.data).slice(1)) : parseJsonArg(String(o.data), "--data");
    if (method === "DELETE" && !client.dryRun) await confirm(`DELETE ${path}?`, g.yes);
    const query = {};
    for (const q of o.query ?? []) {
      const i = q.indexOf("=");
      if (i < 1) throw new EcampError("usage", `--query needs key=value, got "${q}"`);
      (query[q.slice(0, i)] ??= []).push(q.slice(i + 1));
    }
    const res = await client.request(method, path, { body, query, auth: !o.anonymous });
    if (client.dryRun) return printJson({ dryRun: true, requests: client.planned });
    if (res === void 0) return printResult(`${method} ${path}: done`, { ok: true });
    printJson(res);
  });
  const withOpts = (c3, hasBody) => {
    c3.option("-q, --query <key=value>", "query parameter (repeatable)", (v, p = []) => [...p, v]);
    c3.option("--anonymous", "send without token");
    if (hasBody) c3.option("-d, --data <json|@file>", "request body (JSON, or @file.json / @file.yaml)");
    return c3;
  };
  examples(withOpts(api.command("get <path>").description("GET a path or IRI"), false).action(raw("GET")), [
    "ecamp api get camps/1a2b3c4d5e6f",
    "ecamp api get schedule_entries -q period=/api/periods/1a2b3c4d5e6f",
    "ecamp api get / --anonymous   # entry point with all collections"
  ]);
  withOpts(api.command("post <path>").description("POST (create)"), true).action(raw("POST"));
  withOpts(api.command("patch <path>").description("PATCH (merge-patch update)"), true).action(raw("PATCH"));
  withOpts(api.command("delete <path>").description("DELETE (asks; --yes)"), false).action(raw("DELETE"));
  examples(
    program2.command("schema [resource]").description("Show the fields the instance accepts for a resource (from its live OpenAPI spec)").option("--raw", "print the matching OpenAPI schemas as JSON").action(
      action(async ([resource], o, g) => {
        const client = await getClient(g, { requireAuth: false });
        const spec = await client.request("GET", "docs.jsonopenapi", { auth: false, accept: "application/vnd.openapi+json" });
        if (!resource) {
          const rows2 = Object.entries(spec.paths).filter(([p]) => !p.includes("{")).map(([p, ops]) => ({ path: p, methods: Object.keys(ops).filter((m) => ["get", "post"].includes(m)).map((m) => m.toUpperCase()) }));
          return printList(rows2, [
            { key: "path", header: "COLLECTION" },
            { key: "methods", header: "METHODS" }
          ], { idKey: "path" });
        }
        const want = String(resource).toLowerCase().replace(/[_\s-]/g, "");
        const names = Object.keys(spec.components.schemas).filter((n) => {
          const base = n.split(/[-.]/)[0].toLowerCase();
          return (base === want || base + "s" === want || base.replace(/y$/, "ies") === want) && !n.includes("jsonhal") && !n.includes("jsonld");
        });
        if (!names.length) throw new EcampError("not_found", `No schema for "${resource}"`, { hint: "Run ecamp schema without arguments to list collections" });
        if (o.raw) return printJson(Object.fromEntries(names.map((n) => [n, spec.components.schemas[n]])));
        const read = names.find((n) => /-read$/.test(n)) ?? names.find((n) => n.includes("read")) ?? names[0];
        const create = names.find((n) => /write_create(_|$)/.test(n) && !n.includes("jsonMergePatch")) ?? names.find((n) => n.includes("write_create"));
        const update = names.find((n) => /write(_update)?(_validation[^]*)?\.jsonMergePatch$/.test(n) && !n.includes("create"));
        const props = /* @__PURE__ */ new Map();
        const add = (schema, mode) => {
          if (!schema) return;
          const s = spec.components.schemas[schema];
          for (const [k, v] of Object.entries(s.properties ?? {})) {
            const p = props.get(k) ?? { type: "", description: "", create: "", update: false };
            p.type ||= Array.isArray(v.type) ? v.type.join("|") : String(v.type ?? (JSON.stringify(v).includes("$ref") || JSON.stringify(v).includes("iri") ? "iri" : ""));
            p.description ||= (v.description ?? "").replace(/\s+/g, " ").trim();
            if (v.enum) p.enum = v.enum;
            if (mode === "create") p.create = s.required?.includes(k) ? "required" : "optional";
            if (mode === "update") p.update = true;
            props.set(k, p);
          }
        };
        add(read, "read");
        add(create, "create");
        add(update, "update");
        const rows = [...props.entries()].map(([field, p]) => ({ field, ...p }));
        printList(rows, [
          { key: "field", header: "FIELD" },
          { key: "type", header: "TYPE" },
          { key: "create", header: "CREATE" },
          { key: "update", header: "UPDATE", get: (r) => r.update ? "yes" : "" },
          { key: "description", header: "DESCRIPTION", width: 70 }
        ], { idKey: "field" });
      })
    ),
    ["ecamp schema activity", "ecamp schema camp --json", "ecamp schema   # all collections"]
  );
}

// src/commands/content.ts
init_client();
import { readFileSync as readFileSync3 } from "node:fs";
init_errors();
init_model();
async function ctx2(g, o) {
  const client = await getClient(g);
  const camp = await resolveCamp(client, o.camp);
  return { client, camp };
}
async function activityNodes(client, a) {
  const res = await client.get(`activities/${a.id}`);
  const root = link(res, "rootContentNode");
  if (!root) return [];
  return (await client.list("content_nodes", { root })).map(toContentNode).sort((x, y) => x.position - y.position);
}
function pickNode(nodes, ref) {
  const usable = nodes.filter((n) => !["column_layouts", "responsive_layouts"].includes(n.kind));
  return pickOne(ref, usable, "content node", [(n) => n.instanceName, (n) => n.type], (n) => `${n.instanceName || n.type} (${n.kind})`, (n) => n.id);
}
function emptyReport() {
  return { camp: { id: "", title: "", created: false }, created: {}, updated: {}, deleted: {}, unchanged: {}, warnings: [], activities: [] };
}
function readValue(o) {
  if (o.text !== void 0) return String(o.text);
  if (o.file) return String(o.file) === "-" ? readFileSync3(0, "utf8") : readFileSync3(String(o.file), "utf8");
  return void 0;
}
function registerContent(program2) {
  const content = program2.command("content").description("Activity content: Roter Faden, Programm (Storyboard), Sicherheit, Notizen, Material, J+S fields");
  examples(
    content.command("list <activity>").alias("ls").description("List the content blocks of an activity").addOption(campOption()).action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx2(g, o);
        const a = await resolveActivity(client, camp, ref);
        const nodes = (await activityNodes(client, a)).filter((n) => !["column_layouts", "responsive_layouts"].includes(n.kind));
        printList(
          nodes.map((n) => ({ ...n, text: contentNodeText(n) })),
          [
            { key: "id", header: "ID" },
            { key: "type", header: "TYPE" },
            { key: "instanceName", header: "NAME" },
            { key: "slot", header: "SLOT" },
            { key: "text", header: "CONTENT", width: 60 }
          ]
        );
      })
    ),
    ["ecamp content list 2.3"]
  );
  content.command("show <activity> <block>").description("Show one content block (block = type like Storyboard, instance name, or id)").addOption(campOption()).action(
    action(async ([ref, block], o, g) => {
      const { client, camp } = await ctx2(g, o);
      const a = await resolveActivity(client, camp, ref);
      const n = pickNode(await activityNodes(client, a), block);
      let items;
      if (n.kind === "material_nodes") items = (await client.list("material_items", { materialNode: n.iri })).map(toMaterialItem);
      if (out.json) return printJson({ ...n, text: contentNodeText(n), ...items && { materialItems: items } });
      process.stdout.write((contentNodeText(n, items ?? []) ?? "(leer)") + "\n");
    })
  );
  examples(
    content.command("set <activity> <block>").description("Replace the content of a block. Text blocks take text/markdown/HTML; Storyboard takes rows; multi-selects take option keys; Material takes items").addOption(campOption()).option("-t, --text <text>", 'text (light markdown: "- " lists, **bold**, blank line = paragraph)').option("-f, --file <file>", "read text from a file (- = stdin)").option("--json-value <json|@file>", 'structured value: Storyboard [{time,text,responsible}], Material [{article,quantity,unit,list}], multi-select ["key",...]').option("--no-create", "fail instead of adding the block when the activity does not have it").action(
      action(async ([ref, block], o, g) => {
        const { client, camp } = await ctx2(g, o);
        const a = await resolveActivity(client, camp, ref);
        const nodes = await activityNodes(client, a);
        let value = readValue(o);
        if (o.jsonValue !== void 0) {
          const s = String(o.jsonValue);
          value = s.startsWith("@") ? readStructured(s.slice(1)) : parseJsonArg(s, "--json-value");
        }
        if (value === void 0) throw new EcampError("usage", "Pass --text, --file or --json-value");
        let node;
        try {
          node = pickNode(nodes, block);
        } catch (e) {
          if (!(e instanceof EcampError && e.code === "not_found" && o.create !== false)) throw e;
        }
        const report = emptyReport();
        if (!node) node = await createNode(client, nodes, await client.list("content_types"), block, report);
        if (!node) throw new EcampError("not_found", `Could not add block "${block}"`, { hint: report.warnings.join("; ") });
        if (node.kind === "storyboards" && typeof value === "string") value = [{ text: value }];
        await applyContent(client, camp, node, value, { materialLists: await listMaterialLists(client, camp), report });
        if (reportDryRun(client)) return;
        const changed = Object.values(report.updated).reduce((s, v) => s + v, 0) + Object.values(report.created).reduce((s, v) => s + v, 0) + Object.values(report.deleted).reduce((s, v) => s + v, 0);
        printResult(`${a.title} / ${node.instanceName || node.type}: ${changed ? "updated" : "unchanged"}`, { ok: true, activityId: a.id, nodeId: node.id, changed: changed > 0, ...report, warnings: report.warnings });
      })
    ),
    [
      'ecamp content set 2.3 Storycontext --text "Die Ritter suchen den verlorenen Schatz."',
      "ecamp content set 2.3 SafetyConsiderations -f sicherheit.md",
      `ecamp content set 2.3 Storyboard --json-value '[{"time":"0\\'","text":"Einstieg","responsible":"AB"},{"time":"15\\'","text":"Posten"}]'`,
      `ecamp content set 2.3 Material --json-value '[{"article":"Seil","quantity":2,"unit":"Stk","list":"Baumarkt"}]'`,
      `ecamp content set 2.3 LAThematicArea --json-value '["natureAndEnvironment"]'`
    ]
  );
  content.command("add <activity> <type>").description("Add a content block of a type (e.g. Notes, SafetyConsiderations, Storyboard)").addOption(campOption()).option("--name <s>", "instance name (shown as the block title)").action(
    action(async ([ref, type], o, g) => {
      const { client, camp } = await ctx2(g, o);
      const a = await resolveActivity(client, camp, ref);
      const nodes = await activityNodes(client, a);
      const report = emptyReport();
      const node = await createNode(client, nodes, await client.list("content_types"), type, report, true);
      if (!node) throw new EcampError("not_found", `Could not add "${type}"`, { hint: report.warnings.join("; ") });
      if (o.name) await client.patch(node.iri, { instanceName: o.name });
      if (reportDryRun(client)) return;
      printResult(`Added ${type} to ${a.title}`, { ok: true, ...node });
    })
  );
  content.command("remove <activity> <block>").alias("rm").description("Delete a content block").addOption(campOption()).action(
    action(async ([ref, block], o, g) => {
      const { client, camp } = await ctx2(g, o);
      const a = await resolveActivity(client, camp, ref);
      const n = pickNode(await activityNodes(client, a), block);
      if (!client.dryRun) await confirm(`Delete block ${n.instanceName || n.type} of ${a.title}?`, g.yes);
      await client.delete(n.iri);
      if (reportDryRun(client)) return;
      printResult(`Deleted ${n.instanceName || n.type}`, { ok: true, deleted: n.id });
    })
  );
  registerMaterial(program2);
  registerChecklists(program2);
  registerComments(program2);
}
async function createNode(client, nodes, types, typeName, report, force = false) {
  const visible = force ? nodes.filter((n) => n.type.toLowerCase() !== typeName.toLowerCase()) : nodes;
  return findOrCreateContentNode(client, typeName, visible, types, report);
}
function registerMaterial(program2) {
  const mat = program2.command("material").description("Materiallisten and material items");
  mat.command("lists").description("List material lists").addOption(campOption()).action(
    action(async (_a, o, g) => {
      const { client, camp } = await ctx2(g, o);
      printList(await listMaterialLists(client, camp), [
        { key: "id", header: "ID" },
        { key: "name", header: "NAME" },
        { key: "itemCount", header: "ITEMS" },
        { key: "personal", header: "PERSONAL", get: (r) => r.personalForCollaboratorId ? "yes" : "" }
      ]);
    })
  );
  mat.command("list-create <name>").description("Create a material list (e.g. Baumarkt, Lebensmittel)").addOption(campOption()).action(
    action(async ([name], o, g) => {
      const { client, camp } = await ctx2(g, o);
      const ex = (await listMaterialLists(client, camp)).find((l2) => l2.name.toLowerCase() === String(name).toLowerCase());
      if (ex) return printResult(`List ${name} already exists`, ex);
      const res = await client.post("material_lists", { camp: campIri(client, camp), name });
      if (reportDryRun(client)) return;
      const l = toMaterialList(res);
      printResult(`Created list ${l.name}`, l);
    })
  );
  mat.command("list-rename <list> <name>").addOption(campOption()).action(
    action(async ([ref, name], o, g) => {
      const { client, camp } = await ctx2(g, o);
      const l = await resolveMaterialList(client, camp, ref);
      await client.patch(`material_lists/${l.id}`, { name });
      if (reportDryRun(client)) return;
      printResult(`Renamed ${l.name} -> ${name}`, { ok: true, id: l.id, name });
    })
  );
  mat.command("list-delete <list>").addOption(campOption()).action(
    action(async ([ref], o, g) => {
      const { client, camp } = await ctx2(g, o);
      const l = await resolveMaterialList(client, camp, ref);
      if (!client.dryRun) await confirm(`Delete material list ${l.name} with all items?`, g.yes);
      await client.delete(`material_lists/${l.id}`);
      if (reportDryRun(client)) return;
      printResult(`Deleted list ${l.name}`, { ok: true, deleted: l.id });
    })
  );
  examples(
    mat.command("items").alias("ls").description("List material items (whole camp, one list, one activity or one period)").addOption(campOption()).option("-l, --list <list>", "only this material list").option("-a, --activity <activity>", "only this activity").option("-p, --period <period>", "only items attached to this period").action(
      action(async (_a, o, g) => {
        const { client, camp } = await ctx2(g, o);
        const query = { camp: campIri(client, camp) };
        if (o.list) query.materialList = client.iri(`material_lists/${(await resolveMaterialList(client, camp, o.list)).id}`);
        if (o.period) query.period = client.iri(`periods/${(await resolvePeriod(client, camp, o.period)).id}`);
        let items = (await client.list("material_items", query)).map(toMaterialItem);
        const lists = await listMaterialLists(client, camp);
        if (o.activity) {
          const a = await resolveActivity(client, camp, o.activity);
          const ids = new Set((await activityNodes(client, a)).filter((n) => n.kind === "material_nodes").map((n) => n.id));
          items = items.filter((i) => i.materialNodeId && ids.has(i.materialNodeId));
        }
        printList(
          items.map((i) => ({ ...i, list: lists.find((l) => l.id === i.materialListId)?.name ?? null })),
          [
            { key: "id", header: "ID" },
            { key: "quantity", header: "QTY" },
            { key: "unit", header: "UNIT" },
            { key: "article", header: "ARTICLE" },
            { key: "list", header: "LIST" }
          ]
        );
      })
    ),
    ["ecamp material items --list Baumarkt", "ecamp material items --activity 2.3 --json"]
  );
  examples(
    mat.command("add <article>").description("Add a material item to a list, attached to an activity (its Material block) or to a period").addOption(campOption()).requiredOption("-l, --list <list>", "material list").option("--quantity <n>", "Menge").option("--unit <s>", "Einheit").option("-a, --activity <activity>", "attach to this activity's Material block").option("-p, --period <period>", "attach to a period (Lagermaterial) instead").action(
      action(async ([article], o, g) => {
        const { client, camp } = await ctx2(g, o);
        const l = await resolveMaterialList(client, camp, o.list);
        const body = {
          materialList: client.iri(`material_lists/${l.id}`),
          article,
          quantity: o.quantity !== void 0 ? Number(o.quantity) : null,
          unit: o.unit ?? null
        };
        if (o.activity) {
          const a = await resolveActivity(client, camp, o.activity);
          const node = (await activityNodes(client, a)).find((n) => n.kind === "material_nodes");
          if (!node) throw new EcampError("not_found", `${a.title} has no Material block`, { hint: `ecamp content add ${a.id} Material` });
          body.materialNode = node.iri;
        } else {
          const periods = await listPeriods(client, camp);
          const p = o.period ? await resolvePeriod(client, camp, o.period) : periods[0];
          body.period = client.iri(`periods/${p.id}`);
        }
        const res = await client.post("material_items", body);
        if (reportDryRun(client)) return;
        const it = toMaterialItem(res);
        printResult(`Added ${it.quantity ?? ""} ${it.unit ?? ""} ${it.article} to ${l.name}`.replace(/\s+/g, " "), it);
      })
    ),
    ["ecamp material add Seil --quantity 4 --unit Stk -l Baumarkt -a 2.3", "ecamp material add Blache -l Lagermaterial --quantity 6"]
  );
  mat.command("update <item>").description("Update a material item (by id)").option("--article <s>", "Artikel").option("--quantity <n>", "Menge").option("--unit <s>", "Einheit").option("-l, --list <list>", "move to list").addOption(campOption()).action(
    action(async ([id], o, g) => {
      const { client, camp } = await ctx2(g, o);
      const body = {};
      if (o.article !== void 0) body.article = o.article;
      if (o.quantity !== void 0) body.quantity = o.quantity === "" ? null : Number(o.quantity);
      if (o.unit !== void 0) body.unit = o.unit || null;
      if (o.list) body.materialList = client.iri(`material_lists/${(await resolveMaterialList(client, camp, o.list)).id}`);
      const res = await client.patch(`material_items/${idFromIri(id)}`, body);
      if (reportDryRun(client)) return;
      printResult("Updated material item", toMaterialItem(res));
    })
  );
  mat.command("delete <item>").alias("rm").description("Delete a material item (by id)").action(
    action(async ([id], _o, g) => {
      const client = await getClient(g);
      if (!client.dryRun) await confirm(`Delete material item ${id}?`, g.yes);
      await client.delete(`material_items/${idFromIri(id)}`);
      if (reportDryRun(client)) return;
      printResult("Deleted material item", { ok: true, deleted: id });
    })
  );
}
function registerChecklists(program2) {
  const cl = program2.command("checklist").alias("checklists").description("Checklisten (e.g. J+S Ausbildungsziele)");
  cl.command("list").alias("ls").description("List checklists of the camp").addOption(campOption()).option("--prototypes", "list checklist templates instead").action(
    action(async (_a, o, g) => {
      const client = await getClient(g);
      const rows = o.prototypes ? (await client.list("checklists", { isPrototype: "true" })).map(toChecklist) : await listChecklists(client, await resolveCamp(client, o.camp));
      printList(rows, [
        { key: "id", header: "ID" },
        { key: "name", header: "NAME" }
      ]);
    })
  );
  cl.command("show <checklist>").description("Show a checklist as a tree").addOption(campOption()).action(
    action(async ([ref], o, g) => {
      const { client, camp } = await ctx2(g, o);
      const c3 = await resolveChecklist(client, camp, ref);
      const items = (await client.list(`checklists/${c3.id}/checklist_items`)).map(toChecklistItem);
      if (out.json) return printJson({ ...c3, items });
      const walk2 = (parent, depth) => {
        for (const it of items.filter((i) => i.parentId === parent).sort((a, b) => a.position - b.position)) {
          process.stdout.write(`${"  ".repeat(depth)}- ${it.text}  [${it.id}]
`);
          walk2(it.id, depth + 1);
        }
      };
      process.stdout.write(`${c3.name}
`);
      walk2(null, 0);
    })
  );
  cl.command("create <name>").description("Create a checklist (optionally copied from a template)").addOption(campOption()).option("--copy-from <checklist>", "checklist id to copy (e.g. a template from --prototypes)").action(
    action(async ([name], o, g) => {
      const { client, camp } = await ctx2(g, o);
      const res = await client.post("checklists", {
        camp: campIri(client, camp),
        name,
        ...o.copyFrom ? { copyChecklistSource: client.iri(`checklists/${idFromIri(o.copyFrom)}`) } : {}
      });
      if (reportDryRun(client)) return;
      printResult(`Created checklist ${name}`, toChecklist(res));
    })
  );
  cl.command("delete <checklist>").alias("rm").addOption(campOption()).action(
    action(async ([ref], o, g) => {
      const { client, camp } = await ctx2(g, o);
      const c3 = await resolveChecklist(client, camp, ref);
      if (!client.dryRun) await confirm(`Delete checklist ${c3.name}?`, g.yes);
      await client.delete(`checklists/${c3.id}`);
      if (reportDryRun(client)) return;
      printResult(`Deleted checklist ${c3.name}`, { ok: true, deleted: c3.id });
    })
  );
  cl.command("add-item <checklist> <text>").description("Add an item (optionally below a parent item)").addOption(campOption()).option("--parent <item>", "parent item id").option("--position <n>", "position", "0").action(
    action(async ([ref, text], o, g) => {
      const { client, camp } = await ctx2(g, o);
      const c3 = await resolveChecklist(client, camp, ref);
      const res = await client.post("checklist_items", {
        checklist: client.iri(`checklists/${c3.id}`),
        text,
        position: Number(o.position),
        ...o.parent ? { parent: client.iri(`checklist_items/${idFromIri(o.parent)}`) } : {}
      });
      if (reportDryRun(client)) return;
      printResult(`Added "${text}"`, toChecklistItem(res));
    })
  );
  cl.command("delete-item <item>").description("Delete a checklist item (by id)").action(
    action(async ([id], _o, g) => {
      const client = await getClient(g);
      if (!client.dryRun) await confirm(`Delete checklist item ${id}?`, g.yes);
      await client.delete(`checklist_items/${idFromIri(id)}`);
      if (reportDryRun(client)) return;
      printResult("Deleted checklist item", { ok: true, deleted: id });
    })
  );
  examples(
    cl.command("check <activity> <item...>").description("Tick checklist items for an activity (needs a Checklist block in the activity)").addOption(campOption()).option("--uncheck", "untick instead").action(
      action(async ([ref, items], o, g) => {
        const { client, camp } = await ctx2(g, o);
        const a = await resolveActivity(client, camp, ref);
        const node = (await activityNodes(client, a)).find((n) => n.kind === "checklist_nodes");
        if (!node) throw new EcampError("not_found", `${a.title} has no Checklist block`, { hint: `ecamp content add ${a.id} Checklist` });
        const ids = items.map((i) => idFromIri(i));
        await client.patch(node.iri, o.uncheck ? { removeChecklistItemIds: ids } : { addChecklistItemIds: ids });
        if (reportDryRun(client)) return;
        printResult(`${o.uncheck ? "Unticked" : "Ticked"} ${ids.length} item(s) for ${a.title}`, { ok: true, activityId: a.id, nodeId: node.id, items: ids });
      })
    ),
    ["ecamp checklist check 2.3 1a2b3c4d5e6f"]
  );
}
function registerComments(program2) {
  const cm = program2.command("comment").alias("comments").description("Kommentare on activities");
  cm.command("list <activity>").alias("ls").addOption(campOption()).action(
    action(async ([ref], o, g) => {
      const { client, camp } = await ctx2(g, o);
      const a = await resolveActivity(client, camp, ref);
      const [raw, cols] = await Promise.all([client.list(`activities/${a.id}/comments`), listCollaborators(client, camp)]);
      const cs = raw.map(toComment).map((c3) => {
        const col = cols.find((x) => x.id === c3.author || x.userId === c3.author);
        return { ...c3, author: col?.name ?? c3.author };
      });
      printList(
        cs.map((c3) => ({ ...c3, text: c3.textHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() })),
        [
          { key: "createTime", header: "TIME" },
          { key: "author", header: "AUTHOR" },
          { key: "text", header: "TEXT", width: 80 }
        ],
        { empty: "No comments." }
      );
    })
  );
  cm.command("add <activity> <text>").addOption(campOption()).action(
    action(async ([ref, text], o, g) => {
      const { client, camp } = await ctx2(g, o);
      const a = await resolveActivity(client, camp, ref);
      const res = await client.post("comments", { camp: campIri(client, camp), activity: client.iri(`activities/${a.id}`), textHtml: textToHtml(text) });
      if (reportDryRun(client)) return;
      printResult(`Comment added to ${a.title}`, toComment(res));
    })
  );
  cm.command("delete <comment>").alias("rm").action(
    action(async ([id], _o, g) => {
      const client = await getClient(g);
      if (!client.dryRun) await confirm(`Delete comment ${id}?`, g.yes);
      await client.delete(`comments/${idFromIri(id)}`);
      if (reportDryRun(client)) return;
      printResult("Deleted comment", { ok: true, deleted: id });
    })
  );
}

// src/commands/completion.ts
init_errors();
function walk(cmd, path = [], acc = []) {
  const subs = cmd.commands.filter((c3) => !c3._hidden);
  acc.push({
    path,
    subs: subs.flatMap((c3) => [c3.name(), ...c3.aliases()]),
    options: cmd.options.flatMap((o) => [o.long, o.short].filter((x) => !!x))
  });
  for (const c3 of subs) {
    for (const n of [c3.name(), ...c3.aliases()]) walk(c3, [...path, n], acc);
  }
  return acc;
}
function bashScript(program2) {
  const nodes = walk(program2);
  const globals = nodes[0].options.join(" ");
  const known = nodes.filter((n) => n.path.length).map((n) => `"${n.path.join(" ")}"`).join("|");
  const cases = nodes.map((n) => `    "${n.path.join(" ")}") words_="${[...n.subs, ...n.options].join(" ")} ${globals}" ;;`).join("\n");
  return `# bash completion for ecamp. Install: ecamp completion bash > ~/.local/share/bash-completion/completions/ecamp
_ecamp() {
  local cur="\${COMP_WORDS[COMP_CWORD]}" path_="" w try words_=""
  for ((w = 1; w < COMP_CWORD; w++)); do
    [[ "\${COMP_WORDS[w]}" == -* ]] && continue
    try="\${path_:+$path_ }\${COMP_WORDS[w]}"
    case "$try" in
      ${known}) path_="$try" ;;
    esac
  done
  case "$path_" in
${cases}
  esac
  COMPREPLY=( $(compgen -W "$words_" -- "$cur") )
}
complete -o default -F _ecamp ecamp
`;
}
function zshScript(program2) {
  return `#compdef ecamp
# zsh completion for ecamp. Install: ecamp completion zsh > "\${fpath[1]}/_ecamp"
autoload -U bashcompinit && bashcompinit
${bashScript(program2)}`;
}
function fishScript(program2) {
  const nodes = walk(program2);
  const L = ["# fish completion for ecamp. Install: ecamp completion fish > ~/.config/fish/completions/ecamp.fish", "complete -c ecamp -f"];
  for (const n of nodes) {
    const cond = n.path.length ? `__fish_seen_subcommand_from ${n.path[n.path.length - 1]}` : "__fish_use_subcommand";
    for (const s of n.subs) L.push(`complete -c ecamp -n '${cond}' -a '${s}'`);
    for (const o of n.options) {
      if (o.startsWith("--")) L.push(`complete -c ecamp -n '${cond}' -l '${o.slice(2)}'`);
    }
  }
  return L.join("\n") + "\n";
}
function registerCompletion(program2) {
  examples(
    program2.command("completion <shell>").description("Print a shell completion script (bash, zsh, fish)").action(
      action(async ([shell]) => {
        const s = String(shell);
        const script = s === "bash" ? bashScript(program2) : s === "zsh" ? zshScript(program2) : s === "fish" ? fishScript(program2) : void 0;
        if (!script) throw new EcampError("usage", `Unknown shell "${s}" (bash, zsh, fish)`);
        process.stdout.write(script);
      })
    ),
    [
      "ecamp completion bash > ~/.local/share/bash-completion/completions/ecamp",
      'ecamp completion zsh > "${fpath[1]}/_ecamp"',
      "ecamp completion fish > ~/.config/fish/completions/ecamp.fish"
    ]
  );
}

// src/mcp.ts
import { spawn as spawn2 } from "node:child_process";
import { mkdtempSync, writeFileSync as writeFileSync3, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as join2 } from "node:path";
import { createInterface as createInterface2 } from "node:readline";
var campProp = { camp: { type: "string", description: "camp id, title or short title (default: the profile default camp)" } };
var writeProps = {
  dryRun: { type: "boolean", description: "only show the requests that would be sent" }
};
var c2 = (i) => i.camp ? ["--camp", String(i.camp)] : [];
var dry = (i) => i.dryRun ? ["--dry-run"] : [];
var opt = (flag, v) => v === void 0 || v === null || v === "" ? [] : [flag, String(v)];
var many = (flag, v) => Array.isArray(v) ? v.flatMap((x) => [flag, String(x)]) : [];
var TOOLS = [
  {
    name: "ecamp_whoami",
    description: "Show the logged-in eCamp user, instance and default camp.",
    inputSchema: { type: "object", properties: {} },
    args: () => ["whoami"]
  },
  {
    name: "ecamp_camps",
    description: "List the camps (Lager) the user collaborates on.",
    inputSchema: { type: "object", properties: { prototypes: { type: "boolean", description: "list camp templates instead" } } },
    args: (i) => ["camp", "list", "--with-periods", ...i.prototypes ? ["--prototypes"] : []]
  },
  {
    name: "ecamp_describe",
    description: "Compact overview of a whole camp: team, categories, periods, every day with its programme (time, number, category, title, responsibles). Start here. Set content=true to include activity texts.",
    inputSchema: { type: "object", properties: { ...campProp, content: { type: "boolean" }, maxChars: { type: "number" } } },
    args: (i) => ["camp", "describe", ...i.camp ? [String(i.camp)] : [], ...i.content ? ["--content"] : [], ...opt("--max-chars", i.maxChars)]
  },
  {
    name: "ecamp_schedule",
    description: "List the programme (schedule entries), optionally for one day (number or date).",
    inputSchema: { type: "object", properties: { ...campProp, day: { type: "string" }, period: { type: "string" } } },
    args: (i) => ["schedule", "list", ...c2(i), ...opt("--day", i.day), ...opt("--period", i.period)]
  },
  {
    name: "ecamp_activity_show",
    description: 'Show one activity (Block) with schedule, responsibles and all content blocks. activity = id, number like "2.3", or title.',
    inputSchema: { type: "object", required: ["activity"], properties: { ...campProp, activity: { type: "string" } } },
    args: (i) => ["activity", "show", String(i.activity), ...c2(i)]
  },
  {
    name: "ecamp_activity_create",
    description: 'Create and schedule an activity. at = "YYYY-MM-DD HH:MM" or "<day number> HH:MM". duration like "90m" or "1h30".',
    inputSchema: {
      type: "object",
      required: ["title", "category", "at"],
      properties: {
        ...campProp,
        title: { type: "string" },
        category: { type: "string", description: "category short (e.g. LS, LA, ES) or name" },
        at: { type: "string" },
        duration: { type: "string" },
        end: { type: "string" },
        location: { type: "string" },
        responsibles: { type: "array", items: { type: "string" }, description: 'names, K\xFCrzel, e-mails or "me"' },
        ...writeProps
      }
    },
    args: (i) => ["activity", "create", String(i.title), ...c2(i), "--category", String(i.category), "--at", String(i.at), ...opt("--duration", i.duration), ...opt("--end", i.end), ...opt("--location", i.location), ...many("--responsible", i.responsibles), ...dry(i)]
  },
  {
    name: "ecamp_activity_update",
    description: "Change title, location, category or progress label of an activity.",
    inputSchema: { type: "object", required: ["activity"], properties: { ...campProp, activity: { type: "string" }, title: { type: "string" }, location: { type: "string" }, category: { type: "string" }, progress: { type: "string" }, ...writeProps } },
    args: (i) => ["activity", "update", String(i.activity), ...c2(i), ...opt("--title", i.title), ...opt("--location", i.location), ...opt("--category", i.category), ...i.progress !== void 0 ? ["--progress", String(i.progress)] : [], ...dry(i)]
  },
  {
    name: "ecamp_schedule_move",
    description: 'Move a schedule entry (id or number like "2.3") to a new start; keeps the duration unless duration/end is given.',
    inputSchema: { type: "object", required: ["entry"], properties: { ...campProp, entry: { type: "string" }, at: { type: "string" }, day: { type: "string" }, duration: { type: "string" }, end: { type: "string" }, ...writeProps } },
    args: (i) => ["schedule", "move", String(i.entry), ...c2(i), ...opt("--at", i.at), ...opt("--day", i.day), ...opt("--duration", i.duration), ...opt("--end", i.end), ...dry(i)]
  },
  {
    name: "ecamp_content_set",
    description: 'Replace a content block of an activity. block = Storycontext, Storyboard, SafetyConsiderations, Notes, Material, LAThematicArea, ... For text blocks pass text (light markdown). For Storyboard pass value=[{time,text,responsible}], Material value=[{article,quantity,unit,list}], multi-selects value=["optionKey"].',
    inputSchema: { type: "object", required: ["activity", "block"], properties: { ...campProp, activity: { type: "string" }, block: { type: "string" }, text: { type: "string" }, value: {}, ...writeProps } },
    args: (i) => ["content", "set", String(i.activity), String(i.block), ...c2(i), ...opt("--text", i.text), ...i.value !== void 0 ? ["--json-value", JSON.stringify(i.value)] : [], ...dry(i)]
  },
  {
    name: "ecamp_import_plan",
    description: "Apply a plan (whole programme as JSON: categories, activities with schedule and content, materialLists, dayResponsibles) to a camp. Idempotent: matches activities by title. Use dryRun first. See the plan format in the ecamp skill / docs/plan-format.md.",
    inputSchema: { type: "object", required: ["plan"], properties: { ...campProp, plan: { type: "object" }, create: { type: "boolean", description: "create a new camp from plan.camp + plan.periods" }, shiftTo: { type: "string" }, pruneSchedule: { type: "boolean" }, ...writeProps } },
    file: (i) => ({ name: "plan.json", content: JSON.stringify(i.plan) }),
    args: (i) => ["import", "@FILE", ...c2(i), ...i.create ? ["--create"] : [], ...opt("--shift-to", i.shiftTo), ...i.pruneSchedule ? ["--prune-schedule"] : [], ...dry(i)]
  },
  {
    name: "ecamp_export_plan",
    description: "Export a camp as a plan (JSON) that ecamp_import_plan can apply elsewhere.",
    inputSchema: { type: "object", properties: { ...campProp, content: { type: "boolean", default: true } } },
    args: (i) => ["export", "plan", ...c2(i), ...i.content === false ? ["--no-content"] : []]
  },
  {
    name: "ecamp_export_pdf",
    description: "Render a PDF with the instance print service and save it to a local path.",
    inputSchema: { type: "object", required: ["output"], properties: { ...campProp, output: { type: "string" }, contents: { type: "string", description: "cover,picasso,story,program,safety,activitylist,toc" }, activity: { type: "string" } } },
    args: (i) => ["export", "pdf", ...c2(i), "-o", String(i.output), ...opt("--contents", i.contents), ...opt("--activity", i.activity)]
  },
  {
    name: "ecamp_run",
    description: 'Run any ecamp CLI command (argv without the leading "ecamp", e.g. ["material","items","--list","Baumarkt"]). --json is added. Destructive commands need "--yes". Use for everything the other tools do not cover.',
    inputSchema: { type: "object", required: ["args"], properties: { args: { type: "array", items: { type: "string" } } } },
    args: (i) => i.args.map(String)
  }
];
function runSelf(args) {
  return new Promise((resolve) => {
    const p = spawn2(process.execPath, [process.argv[1], ...args, "--json"], {
      env: { ...process.env, ECAMP_NO_BROWSER: "1" },
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stdout = "";
    let stderr = "";
    p.stdout.on("data", (d) => stdout += d);
    p.stderr.on("data", (d) => stderr += d);
    p.on("close", (code) => resolve({ code: code ?? 1, stdout, stderr }));
  });
}
async function callTool(name, input) {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return { isError: true, text: `unknown tool ${name}` };
  let dir;
  try {
    let args = tool.args(input ?? {});
    const f = tool.file?.(input ?? {});
    if (f) {
      dir = mkdtempSync(join2(tmpdir(), "ecamp-mcp-"));
      const path = join2(dir, f.name);
      writeFileSync3(path, f.content, { mode: 384 });
      args = args.map((a) => a === "@FILE" ? path : a);
    }
    const r = await runSelf(args);
    const text = (r.stdout.trim() || r.stderr.trim() || `exit ${r.code}`).slice(0, 2e5);
    return { isError: r.code !== 0, text: r.code !== 0 && r.stdout.trim() ? `${r.stdout.trim()}
${r.stderr.trim()}` : text };
  } catch (e) {
    return { isError: true, text: e.message };
  } finally {
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
}
async function serveMcp() {
  const send = (msg) => process.stdout.write(JSON.stringify(msg) + "\n");
  const rl = createInterface2({ input: process.stdin });
  const pending = [];
  for await (const line of rl) {
    if (!line.trim()) continue;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
      continue;
    }
    const id = msg.id;
    const method = msg.method;
    const params = msg.params ?? {};
    if (id === void 0) continue;
    const reply = (result) => send({ jsonrpc: "2.0", id, result });
    switch (method) {
      case "initialize":
        reply({
          protocolVersion: params.protocolVersion ?? "2025-06-18",
          capabilities: { tools: {} },
          serverInfo: { name: "ecamp", version: true ? "0.2.0" : "dev" },
          instructions: 'eCamp v3 camp planning. Start with ecamp_describe (whole camp in one call). Times are camp-local ("2026-07-12 14:00" or "2 14:00" = day 2). Use dryRun before bulk writes. Errors come back as JSON {error:{code,message,hint,candidates}}.'
        });
        break;
      case "ping":
        reply({});
        break;
      case "tools/list":
        reply({ tools: TOOLS.map((t) => ({ name: t.name, description: t.description, inputSchema: t.inputSchema })) });
        break;
      case "tools/call": {
        const p = callTool(String(params.name), params.arguments ?? {}).then((r) => {
          reply({ content: [{ type: "text", text: r.text }], isError: r.isError });
        });
        pending.push(p);
        break;
      }
      default:
        send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  }
  await Promise.all(pending);
}
function registerMcp(program2) {
  program2.command("mcp").description("Run as an MCP server on stdio (for Claude Code, Claude Desktop, other agents)").addHelpText("after", "\nExample (Claude Code):\n  $ claude mcp add ecamp -- ecamp mcp\n  $ claude mcp add ecamp -e ECAMP_URL=https://camp.pfadimh.ch -- npx -y https://github.com/PfadiMH/ecamp-cli/tarball/main mcp").action(action(async () => serveMcp()));
}

// src/main.ts
var VERSION = true ? "0.2.0" : "0.0.0-dev";
function buildProgram() {
  const program2 = new Command();
  program2.name("ecamp").description(
    "Command-line client for eCamp v3 (camp planning for scouts). Works with ecamp3.ch, camp.pfadimh.ch and any other eCamp v3 instance. Made for people and AI agents: tables on a terminal, stable JSON with --json, no prompts without a TTY, --dry-run for every write."
  ).version(VERSION, "-V, --version").addOption(new Option("-i, --instance <url|profile>", "eCamp instance: URL, profile name or alias (dev, ecamp3, pfadimh); env ECAMP_URL")).option("--json", "machine-readable JSON output (errors as JSON on stderr)").option("-q, --quiet", "print only ids (lists) or nothing (writes)").option("-y, --yes", "do not ask before destructive actions (required without a TTY)").option("-n, --dry-run", "show the write requests that would be sent, send nothing").option("-v, --verbose", "log HTTP requests to stderr").option("--no-color", "no ANSI colours").showSuggestionAfterError(true).configureHelp({ sortSubcommands: false, showGlobalOptions: true }).hook("preAction", (_this, actionCmd) => {
    const g = actionCmd.optsWithGlobals();
    configureOutput({
      json: !!g.json || process.env.ECAMP_OUTPUT === "json",
      quiet: !!g.quiet,
      verbose: !!g.verbose || !!process.env.ECAMP_DEBUG,
      color: g.color !== false && !!process.stdout.isTTY && !process.env.NO_COLOR
    });
  });
  program2.addHelpText(
    "after",
    `
Getting started:
  $ ecamp login --instance https://www.ecamp3.ch --email you@example.com
  $ ecamp login --instance https://camp.pfadimh.ch --sso
  $ ecamp camp list
  $ ecamp camp use "SoLa 26"
  $ ecamp camp describe
  $ ecamp schedule list --day 2
  $ ecamp activity create "Postenlauf" --category LS --at "2 14:00" --duration 2h
  $ ecamp export pdf

Environment: ECAMP_URL, ECAMP_PROFILE, ECAMP_CAMP, ECAMP_TOKEN, ECAMP_EMAIL + ECAMP_PASSWORD, ECAMP_OUTPUT=json,
             ECAMP_CONFIG_DIR, NO_COLOR.
Exit codes:  0 ok, 1 error, 2 usage, 3 auth, 4 not found, 5 validation, 6 forbidden, 7 ambiguous/conflict,
             8 network/server, 10 confirmation required.
Docs:        https://github.com/PfadiMH/ecamp-cli`
  );
  registerAuth(program2);
  registerCamp(program2);
  registerProgram(program2);
  registerContent(program2);
  registerExport(program2);
  registerMisc(program2);
  registerCompletion(program2);
  registerMcp(program2);
  return program2;
}
async function main(argv) {
  const program2 = buildProgram();
  program2.exitOverride();
  program2.configureOutput({
    writeErr: (s) => process.stderr.write(s)
  });
  try {
    configureOutput({ json: argv.includes("--json") || process.env.ECAMP_OUTPUT === "json", color: !!process.stderr.isTTY && !process.env.NO_COLOR && !argv.includes("--no-color") });
    await program2.parseAsync(argv);
    return EXIT.OK;
  } catch (e) {
    if (e instanceof CommanderError) {
      if (e.code === "commander.helpDisplayed" || e.code === "commander.version" || e.code === "commander.help") return EXIT.OK;
      if (argv.includes("--json")) process.stderr.write(JSON.stringify({ error: { code: "usage", message: e.message.replace(/^error: /, "") } }) + "\n");
      return EXIT.USAGE;
    }
    return printError(e);
  }
}
var isEntry = (() => {
  try {
    return import.meta.url === `file://${process.argv[1]}` || /ecamp(\.mjs)?$/.test(process.argv[1] ?? "") || process.argv[1]?.endsWith("main.ts");
  } catch {
    return false;
  }
})();
if (isEntry && !process.env.ECAMP_NO_MAIN) {
  process.stdout.on("error", (e) => {
    if (e.code === "EPIPE") process.exit(0);
    throw e;
  });
  main(process.argv).then((code) => {
    process.exitCode = code;
  });
}
export {
  VERSION,
  buildProgram,
  main
};
