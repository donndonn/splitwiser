# Add an expense

Add an expense lets a group member describe a cost, assign who paid, split it, and see it on the group home and activity feed.

## Sub-features

- `expense-open` opens the add-expense flow from group home and from the Add tab.
- `expense-from-groups` opens add expense from `Your groups` without opening the group first. One group skips the picker. Several groups use a sheet. No groups offers `Create group`.
- `expense-manual` skips Gemini prefill and fills the form by hand.
- `expense-save-equal` saves a simple equal-split expense.
- `expense-home-row` shows the saved expense on group home.
- `expense-activity` shows a created-expense row on Activity.

## How to get to it (user POV)

- On group home, choose `Add expense`.
- In the group tab bar, choose `Add`.
- On `Your groups`, choose `Add expense`. One group opens the form. Several groups ask you to pick one. No groups offers `Create group`.
- After opening the describe step, choose `Enter manually` (default proof path).
- `Fill form` (Gemini) and `Scan receipt` are optional production-boundary paths.

## Driving it with Cursor browser

Preconditions:

- Signed in as Alice.
- A group named `<GROUP_NAME_PREFIX> Cabin` exists and Alice is a member. Create it with the create-group recipe if needed.
- Prefer two participants: on tab `Members`, in `Add people by name`, fill placeholder `Name` with `Sam` and choose `Add`. The members list then includes `Alice Verify` and `Sam`.
- Do not use `Fill form` or `Scan receipt` unless proving those sub-features and `GOOGLE_API_KEY` is configured.

- **Groups list, one group.** On heading `Your groups` with exactly one group, choose `Add expense`. Heading becomes `Add expense` for that group without visiting group home first. Textbox `Describe the expense` is visible.
- **Groups list, several groups.** With two or more groups, choose `Add expense`. A sheet titled `Choose a group` lists those groups. Choose `<GROUP_NAME_PREFIX> Cabin`. Heading becomes `Add expense`.
- **Groups list, no groups.** With an account that has no groups, choose `Add expense`. The sheet title is `Create a group first` and includes link `Create group`, which opens heading `New group`.
- **Home entry.** On group home `<GROUP_NAME_PREFIX> Cabin`, choose the floating link `Add expense` (pill, bottom-right, above the group tab bar). There is no full-width Add expense button and no group picker. Heading is `Add expense`. Textbox `Describe the expense` is visible with buttons `Fill form`, `Enter manually`, and `Scan receipt`.
- **Tab entry.** From group home, choose tab `Add`. The same describe step appears.
- **Manual form.** Choose `Enter manually`. Heading stays `Add expense`. Textbox `What was it for?` and an amount field whose name starts with `Amount` are visible. Default split copy includes `split` `equally`. Default payer is Alice's display name.
- **Fill.** Fill `What was it for?` with `Groceries`. Fill the amount textbox with `12.34`. Leave date as today.
- **Save.** Choose button `Add expense`. The app returns to group home. `Recent expenses` includes `Groceries`. Amount displays as `$12.34`. The paid-by line is `You paid $12.34` when Alice paid (the list says `You`, not `Alice Verify`). With Sam on the expense, the row’s stake reads `Owes you` and `$6.17`. `Your balance` reads `You're owed $6.17`, with the line `1 person owes you`. Screenshot `add-expense-home.png`.
- **Activity.** Choose tab `Activity`. A row describes Alice adding Groceries (wording includes `Groceries` and `$12.34`, and the actor name `Alice Verify`). Screenshot `add-expense-activity.png`.
- **Proof.** Save the describe step, the filled manual form, group home with the new row, and activity. If `Fill form` / `Scan receipt` were skipped, record that skip — do not mark them verified.

## Gotchas

- The first Add expense screen is a describe step, not the money form. `Describe the expense` is a tall textarea. `Add expense` on that step does not exist until after `Enter manually`.
- On `Your groups` and on group home, `Add expense` is the floating pill above the tab bar, over `Recent expenses` on group home. Group home links straight to that group's form. On `Your groups`, one group skips the picker, and zero or many groups open a sheet. Do not confuse either pill with the form submit button.
- `Scan receipt` leaves the describe step for a page whose only primary control is `Upload receipt`. Skip it with `Fill form` unless `GOOGLE_API_KEY` is set. Opening the expense and `Show details` is the expense-detail feature, not this one.
- `Fill form` needs `GOOGLE_API_KEY` and hits Gemini rate limits. A toast error is not a product-regression by itself if the key is missing.
- Equal split among Alice and Sam makes Alice owed and Sam owe. `All settled up` is wrong after this expense; expect a non-zero `Your balance` on home (`You're owed $6.17` with two members).
- Equal split with only Alice (no Sam) stays settled because she paid her own share. If you skipped the Sam placeholder, assert `All settled up` and still assert the Groceries row exists.
- Reopening `Groceries` (heading `Expense`, `Show details`) is the expense-detail feature. This recipe stops at group home and Activity.
