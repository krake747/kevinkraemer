import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_DECOR_MARK_DOCS: DsAtomDocs = {
    usage: "DecorMark is the small plus on the joint where two borders meet. It marks the seam between chrome cells or panel cells, the way a registration mark frames a print sheet. It is decoration: the component is hidden from screen readers and never carries state.",
    props: [
        {
            element: "Corner",
            points: [
                "top-left, top-right, bottom-right, and bottom-left anchor the mark to that corner of its parent cell.",
                "Anchor from the cell that meets an internal joint. The mark straddles both borders and stays inside the panel.",
            ],
        },
        {
            element: "Arm",
            points: [
                "full draws both strokes and reads as a plus.",
                "short stops the vertical stroke early, for tighter chrome in the header and footer.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Put the mark on an internal joint where two cells meet.",
        },
        {
            kind: "do",
            text: "Keep it to chrome and panel seams. A page of pluses reads as noise.",
        },
        {
            kind: "dont",
            text: "Do not put it on the outer edge of a panel. Half the mark falls outside the frame.",
        },
    ],
}
