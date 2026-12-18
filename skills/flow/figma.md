# CASA in Figma

Needs the Figma MCP connector. Load the `figma-use` skill before `use_figma`, and call `create_session` with the file key first; pass its `sessionId` on every Figma call.

## Read a flow (read-only)

1. From `figma.com/design/<fileKey>/…?node-id=1-2`, the file key is `<fileKey>` and the node is `1:2`.
2. Read `${CLAUDE_SKILL_DIR}/figma-read.js` and pass its whole text as `use_figma`'s `code`. Change only the `FRAME_ID` line to that node; leave the rest as it is.
3. It finds boxes named `CASA/Box` or `Flow/Box`, whose variant gives the kind. It reads arrows as connectors, or as vectors named `Arrow C1-C2` / `Arrow S4-End`, and keeps each box's own tag.
4. Check the result:
   - `unknownKinds > 0`: set those kinds from a screenshot.
   - `duplicateTags`: two boxes share a tag; ask the user which is which.
   - A box with `→ ?` had no arrow: look at the screenshot.
5. Run the checker on the lines, then reply as SKILL.md says. Arrows carry no `then`: if a state → state ERROR is a story step the UI plays one after another, add `then` to that line before checking, and say so.

## Draw a flow (writes to the user's file)

**Ask the user first.** Draw on a new page, a duplicate or a new file, never on their original frames.

1. **Write and check the text form first** (SKILL.md).
2. **Style.**
   - If the file has a `CASA/Box` component set, use instances: set `Kind` (State, Action, Condition), `Tag` and `Label`. Load the box's fonts first.
   - Otherwise build each box as a vertical auto-layout frame: a coloured header (kind and tag) over a label (`textAutoResize = 'HEIGHT'`). Colours: Condition `#9b45c4` (dashed stroke), State `#1f9d60`, Action `#d9772b`.
3. **Layout.** Left to right, one column per step, branches stacked, start conditions in the left column. Put "End" pills under or beside the last box.
4. **Arrows are vectors.** `figma.createConnector` does not exist in design files.
   - Use `figma.createVector()` and `setVectorNetworkAsync` with elbow points.
   - Set the arrow head as `strokeCap: 'ARROW_LINES'` on the last vertex inside the network. Setting the vector's own `strokeCap` afterwards removes the heads.
   - Keep one attach height per row, so straight arrows stay straight.
   - Name each arrow `Arrow <from>-<to>`, so the flow can be read back.
5. **Verify.** Return the node ids and look at a screenshot of the frame before replying.
