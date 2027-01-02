import { RuleTester } from "vite-plus/lint/plugins-dev"
import { describe, it } from "vite-plus/test"

import { noRepeatedSearchHints } from "./no-repeated-search-hints.js"

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
    languageOptions: { parserOptions: { lang: "tsx" } },
})

tester.run("kk/no-repeated-search-hints", noRepeatedSearchHints, {
    valid: [
        {
            name: "the shared input module owns the search hints",
            filename: "src/ui/input.tsx",
            code: `import { inputHints } from "@ui-sdk/core"\nconst searchHints = inputHints("search")\nexport const hints = searchHints`,
        },
        {
            name: "migrated log filter relies on Input defaults",
            filename: "src/features/log/filter-search.tsx",
            code: `import { Input, InputPrompt } from "@ui/input"\nexport function LogFilterSearch() {\nreturn <Input type="search" aria-label="Search logs"><InputPrompt /></Input>\n}`,
        },
        {
            name: "migrated site search relies on Input defaults",
            filename: "src/features/search/interface.tsx",
            code: `import { Input, InputPrompt } from "@ui/input"\nexport function SearchInterface() {\nreturn <Input type="search" placeholder="Search" aria-label="Search site"><InputPrompt /></Input>\n}`,
        },
        {
            name: "migrated command palette relies on CommandInput defaults",
            filename: "src/features/command-palette/dialog.tsx",
            code: `import { CommandInput } from "@ui/command"\nexport function CommandPaletteDialogBody() {\nreturn <CommandInput id="command-palette-input" aria-label="Search commands and pages" />\n}`,
        },
        {
            name: "message hints keep their own kind",
            filename: "src/features/ama/form.tsx",
            code: `import { inputHints } from "@ui-sdk/core"\nimport { Input, InputPrompt } from "@ui/input"\nexport function AmaForm() {\nconst messageHints = inputHints("message", { enter: "send" })\nreturn <Input type="search" autocomplete={messageHints.autoComplete} autocapitalize={messageHints.autoCapitalize} autocorrect={messageHints.autoCorrect} spellcheck={messageHints.spellCheck !== "false"} enterkeyhint={messageHints.enterKeyHint} inputmode={messageHints.inputMode}><InputPrompt /></Input>\n}`,
        },
        {
            name: "other input hint kinds stay outside the rule",
            filename: "src/features/example/form.tsx",
            code: `import { inputHints } from "@ui-sdk/core"\nconst emailHints = inputHints("email")\nexport const hints = emailHints`,
        },
        {
            name: "explicit caller overrides stay allowed",
            filename: "src/features/example/form.tsx",
            code: `import { Input } from "@ui/input"\nexport function ExampleForm() {\nreturn <Input type="search" autocomplete="on" autocapitalize="words" spellcheck={true} enterkeyhint="go" inputmode="text" />\n}`,
        },
        {
            name: "spec files are skipped",
            filename: "src/features/log/filter-search.browser.spec.tsx",
            code: `const hints = inputHints("search")`,
        },
        {
            name: "files outside src are skipped",
            filename: "scripts/search-hints.ts",
            code: `const hints = inputHints("search")`,
        },
    ],
    invalid: [
        {
            name: "log filter repeated the search hints before migration",
            filename: "src/features/log/filter-search.tsx",
            code: `import { inputHints, isComposing } from "@ui-sdk/core"\nimport { Input, InputPrompt } from "@ui/input"\nexport function LogFilterSearch() {\nconst searchHints = inputHints("search")\nreturn <Input type="search" autocomplete={searchHints.autoComplete} autocapitalize={searchHints.autoCapitalize} spellcheck={searchHints.spellCheck !== "false"} enterkeyhint={searchHints.enterKeyHint} inputmode={searchHints.inputMode}><InputPrompt /></Input>\n}`,
            errors: [{ messageId: "repeatedSearchHints" }],
        },
        {
            name: "site search repeated the search hints before migration",
            filename: "src/features/search/interface.tsx",
            code: `import { inputHints, isComposing } from "@ui-sdk/core"\nimport { Input, InputPrompt } from "@ui/input"\nexport function SearchInterface() {\nconst searchHints = inputHints("search")\nreturn <Input type="search" autocomplete={searchHints.autoComplete} autocapitalize={searchHints.autoCapitalize} spellcheck={searchHints.spellCheck !== "false"} enterkeyhint={searchHints.enterKeyHint} inputmode={searchHints.inputMode}><InputPrompt /></Input>\n}`,
            errors: [{ messageId: "repeatedSearchHints" }],
        },
        {
            name: "command palette repeated the search hints before migration",
            filename: "src/features/command-palette/dialog.tsx",
            code: `import { inputHints } from "@ui-sdk/core"\nimport { CommandInput } from "@ui/command"\nexport function CommandPaletteDialogBody() {\nconst searchHints = inputHints("search")\nreturn <CommandInput id="command-palette-input" aria-label="Search commands and pages" autocomplete={searchHints.autoComplete} autocapitalize={searchHints.autoCapitalize} spellcheck={searchHints.spellCheck !== "false"} enterkeyhint={searchHints.enterKeyHint} inputmode={searchHints.inputMode} />\n}`,
            errors: [{ messageId: "repeatedSearchHints" }],
        },
        {
            name: "literal search hint attributes repeated on an input",
            filename: "src/features/example/search.tsx",
            code: `export function ExampleSearch() {\nreturn <input type="search" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" inputmode="search" />\n}`,
            errors: [{ messageId: "repeatedSearchHints" }],
        },
    ],
})
