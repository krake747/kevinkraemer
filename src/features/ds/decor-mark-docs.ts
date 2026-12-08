import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_DECOR_MARK_DOCS: DsAtomDocs = {
    usage: "DecorMark is the small plus on the joint where two borders meet. It marks the seam between chrome cells or panel cells, the way a registration mark frames a print sheet. It is decoration. Screen readers skip it, and it holds no state.",
    props: [
        {
            element: "Position",
            points: [
                "One value per corner of the parent cell. The default is top-left.",
                "Place it inside the relative cell that touches the joint. The mark straddles both borders without leaving the panel.",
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
