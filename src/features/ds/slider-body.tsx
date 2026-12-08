import { DsRow } from "@features/ds/row"
import { Field, FieldLabel } from "@ui/field"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "@ui/slider"
import { createSignal } from "solid-js"

const formatSignal: Intl.NumberFormatOptions = { style: "percent" }

export function DsSliderBody() {
    const [signal, setSignal] = createSignal(0.6)

    return (
        <DsRow>
            <div class="w-full max-w-sm">
                <Field>
                    <Slider
                        value={signal()}
                        min={0}
                        max={1}
                        step={0.01}
                        format={formatSignal}
                        onValueChange={(next) => {
                            if (typeof next === "number") {
                                setSignal(next)
                            }
                        }}
                    >
                        <div class="flex items-baseline justify-between gap-2">
                            <FieldLabel>Signal</FieldLabel>
                            <SliderValue />
                        </div>
                        <SliderControl>
                            <SliderTrack>
                                <SliderIndicator />
                                <SliderThumb />
                            </SliderTrack>
                        </SliderControl>
                    </Slider>
                </Field>
            </div>
        </DsRow>
    )
}
