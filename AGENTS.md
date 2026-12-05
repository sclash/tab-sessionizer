# Tab Sessionizer


## Bottom line
- Google Chrome extensions to create and manage browsers sessions
- The Sessions in the extension shall be in sync with the Google Account

## Commands from the browser
Refer to the `manifest.json` file `"commands"` section
- `toggle-ui`: `Alt+W` to open/close the UI in `google-chrome`
- `add-all-to-new-session`: `Alt+N` Add all tab to new session, it should ask me for a session name before saving it
- `add-all-to-session`: `Alt+A` Add all tab to current session
- `add-tab-to-new-session`: `Alt+T` Add current tab to current session
- `add-tab-to-session`: `Alt+Y` Add current tab to a saved session, It should ask me which session I want it to attach it to, by toggling the UI where all my sessions are open (see next setion of the document)

## UI
- For the UI styling and functionalities refer to the files in the `backcground_example.js` and `content_example.js` directory
- When the UI gets toggled it should display all the saved session names sorted by the most recently open one, if no session is available it should display a message that indicates this
- The UI defaults is `normal` mode. When it first gets opened, if I switch to `insert` mode I should be able to search session by name
- When a session is under selection it should be displayed which tabs are saved in the session

## Command while the UI is open
**NOTE**: The commands are case sensitive, and should be properly handled accordiliny. There is a difference between `O` (uppercase `o`) and `o` (lowercase `o`)

- `Esc` to exit `insert` mode and switch to `normal` mode (default should be `normal` mode when the UI is first toggled)
- `i` to enter `insert` mode from `normal` mode
- `q` in `normal` mode to close the UI
- `?` in `normal` mode to display shortocuts commands
- `Enter` in `normal` should open the session under selction in the currently open browser window
- `O` in `normal` should open the session under selction in a new browser window
- `j` in `normal` move down among sessions
- `k` in `normal` move up among sessions
- `d` in `normal` close the session
- `D` in `normal` delete the session under selction, it should ask for confirmation before deleting it
- `r` in `normal` rename session currently under selection
- `s` in `normal` sort sessions: default sorting is by the most recently used one, if `s` is pressed the sorting should switch from most recent to alphabetical and vice versa

- `l` in `normal` put the session into focus: show which tab are saved in the session
- `h` in `normal` put the session out of focus: returns to the main UI tab where all saved sessions are displayed (should work if and only if a session is into focus)
- `o` in `normal` should open the tab under selection in the current browser window, without adding it to a session if a session is currently open
- `dd` in `normal` delete the tab under selction from the sesssion, it should ask for confirmation before deleting it
- `ff` in `normal` I want to search all through all the tabs saved in all the sessions. The session name the tab belongs to should be displayed while searching

### Help window (`?`)
The help window uses the same vim logic as the main UI:
- `j` / `k` in `normal` mode move the shortcut selection
- `i` in `normal` mode enters `insert` mode to filter shortcuts by name/description
- `Esc` in `insert` mode returns to `normal`; `Esc` (or `?`) in `normal` mode closes the help window
- `q` closes the whole UI

## Note

Some of the keybindings might conflict with some of other extensions asuch as [vimium](https://chromewebstore.google.com/detail/vimium/dbepggeogbaibhgnhhndojpepiihcmeb) 
- In `chrome` the `vimium` is handled specifically as  you can see in the `background_example.js` file  as it is another extension that I use, and can create conflicts with the keybindings specified before

## Additional
- Ideally I would like to see which session I am currently into () displayed either in place or next to the icon of these extension
