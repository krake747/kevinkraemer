# The theme change reveals from the toggle

Toggling the theme swaps every colour at once, where a custom-property fade is rejected by this
motion language and per-element suppression has no gesture. We run the change inside a same-document
view transition and reveal the incoming snapshot as a circle from the toggle's center with a
farthest-corner radius, falling back to the suppressed snap without the API or under reduced motion.

- **Considered Options**: a top-down stepped scan put the fixed header inside the first step, so it
  popped as a block; anchoring the reveal at the pressed control restores cause and effect.
