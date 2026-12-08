import type { ComponentProps } from "@solidjs/web"
import {
    Slider as BaseSlider,
    SliderControl as BaseSliderControl,
    SliderIndicator as BaseSliderIndicator,
    SliderThumb as BaseSliderThumb,
    SliderTrack as BaseSliderTrack,
    SliderValue as BaseSliderValue,
} from "@ui-sdk/solid/slider"
import { cx } from "@ui/cva.config"
import { omit, type VoidProps } from "solid-js"

type SliderProps<Value extends number | number[]> = ComponentProps<typeof BaseSlider<Value>>

export function Slider<Value extends number | number[] = number | number[]>(props: SliderProps<Value>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseSlider {...rest} class={cx("flex flex-col gap-2", props.class)}>
            {props.children}
        </BaseSlider>
    )
}

export function SliderValue(props: ComponentProps<typeof BaseSliderValue>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseSliderValue
            {...rest}
            class={cx("font-mono text-xs tabular-nums text-stone-900 dark:text-stone-100", props.class)}
        >
            {props.children}
        </BaseSliderValue>
    )
}

export function SliderControl(props: ComponentProps<typeof BaseSliderControl>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseSliderControl {...rest} class={cx("flex h-6 w-full cursor-pointer items-center", props.class)}>
            {props.children}
        </BaseSliderControl>
    )
}

export function SliderTrack(props: ComponentProps<typeof BaseSliderTrack>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseSliderTrack {...rest} class={cx("h-1 w-full bg-kk-line", props.class)}>
            {props.children}
        </BaseSliderTrack>
    )
}

export function SliderIndicator(props: VoidProps<ComponentProps<typeof BaseSliderIndicator>>) {
    const rest = omit(props, "class", "children")

    return <BaseSliderIndicator {...rest} class={cx("bg-emerald-700 dark:bg-emerald-400", props.class)} />
}

export function SliderThumb(props: ComponentProps<typeof BaseSliderThumb>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseSliderThumb
            {...rest}
            class={cx(
                "size-3 bg-emerald-700 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-emerald-500 dark:bg-emerald-400",
                props.class,
            )}
        >
            {props.children}
        </BaseSliderThumb>
    )
}
