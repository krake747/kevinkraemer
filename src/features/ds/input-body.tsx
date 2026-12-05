import { Input, InputPrompt } from "@ui/input"

export function DsInputBody() {
    return (
        <Input placeholder="Filter atoms" aria-label="Filter atoms">
            <InputPrompt />
        </Input>
    )
}
