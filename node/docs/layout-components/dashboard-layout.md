---
title: DashboardLayout
sidebar_position: 4
---

The full admin shell: collapsible sidebar, sticky header, breadcrumbs, global search, account
menu, settings panel and footer.

`AdminDashboardLayout` — what [SchemaAdmin](../base-components/schema-admin.md) mounts through
`SchemaLayout` — is this component wired to React Admin. Mount `DashboardLayout` yourself only
when you replace `LayoutComponent` entirely and still want this chrome.

## Example

```tsx
import {DashboardLayout, LayoutProvider} from 'habarico';

<LayoutProvider settings={settings} currentUser={currentUser}>
  <DashboardLayout
    logo={{Component: Logo}}
    menu={{items: menuItems}}
    account={{menuItems: accountItems}}
    language={{availableLanguages}}
    search={{Component: GlobalSearch}}
    breadcrumbs
    appearance
    arrangement={{header: true}}
    status={{version: '6.8.0', environment: 'prod'}}
  >
    {children}
  </DashboardLayout>
</LayoutProvider>
```

## Props

Every prop is a **slot**: passing it enables the feature, and its value configures it. A slot whose
configuration is entirely optional also accepts `true` — `<DashboardLayout appearance />` enables
the appearance controls with their defaults.

| Name | Type | Description |
|---|---|---|
| `children` (required) | `ReactNode` | The routed content |
| `logo` | `LogoSlot` | `{Component}` — logo above the menu |
| `menu` | `MenuSlot` | `{items, Component?}` — the sidebar |
| `account` | `AccountSlot` | `{menuItems}` — the account popover |
| `workspaces` | `WorkspacesSlot` | `{items}` — the workspace switcher |
| `language` | `LanguageSlot` | `{availableLanguages}` — the language popover |
| `appearance` | `AppearanceSlot` | `true` or `{labels?, tooltip?, header?}` — light/dark and contrast controls |
| `arrangement` | `ArrangementSlot` | `true` or `{labels?, tooltip?, header?}` — the page-width control |
| `table` | `TableSlot` | `true` or `{labels?}` — the table-density section of the settings panel |
| `notifications` | `NotificationsSlot` | `true` or `{Component?, count?, tooltip?, labels?, onItemClick?, onViewAll?}` — the notifications bell and panel, see [below](#notifications) |
| `search` | `SearchSlot` | `true` or `{Component?, tooltip?}` — the global search bar |
| `breadcrumbs` | `BreadcrumbsSlot` | `true` or `{Component?, icon?}` — the header breadcrumb trail |
| `settings` | `SettingsSlot` | `true` or `{Component?, labels?, tooltip?}` — the settings drawer |
| `header` | `HeaderSlot` | `{start?, end?}` — the application's own header items, see [below](#your-own-items-in-the-header) |
| `marketing` | `MarketingSlot` | `{logo?, label?, href?}` — the marketing block at the bottom of the sidebar |
| `status` | `StatusSlot` | `{version?, environment?, labels?}` — the version / environment strip |
| `sx` | `SxProps<Theme>` | MUI style override |

## Breadcrumbs and actions in the header

The breadcrumb trail and the current view's actions share the header row, and the header keeps a
single line however long either of them is:

- **The actions never shrink or wrap.** The trail gives way instead: the current (last) crumb
  truncates with an ellipsis to the room left next to the actions, and shows its full title in a
  tooltip. The parent crumbs keep their width, up to their own cap.
- **The actions compact when a long trail would be squeezed out.** The layout measures its header
  row, not the viewport — so the sidebar, the header icons and the length of the trail all count. A
  trail that does not fit and is left less than about 320px turns the actions icon-only (the label
  moves into a tooltip), and if that is still not enough, folds them all into the `⋮` menu. A short
  trail keeps the labelled buttons; the actions expand again once there is room.

The schema-driven page toolbar follows this on its own. Below the `sm` breakpoint the trail has a
row of its own and nothing is compacted.

## Your own items in the header

The `header` slot takes application-wide items that do not depend on the page, such as an import
status or a help button. Each is any `ReactNode`:

- `start` follows the page's actions and the search, before the header icons (language,
  notifications, appearance, page width, settings).
- `end` follows the header icons, before the account.

They sit in a row as tall as the header icons and spaced like them, and the actions compaction
leaves them alone: a long trail compacts the page's actions, never these items. The page's actions
themselves stay with `HeaderActionsPortal`.

```tsx
<DashboardLayout
  header={{
    start: <ImportStatus />,
    end: <HelpButton />,
  }}
>
  {children}
</DashboardLayout>
```

Below the `sm` breakpoint the header row holds only the nav trigger and the icons. An item wider
than an icon hides itself there, for example with `sx={{display: {xs: 'none', sm: 'flex'}}}`.

## Notifications

The `notifications` slot puts a bell with a badge in the header. By default it opens the built-in
`NotificationsPanel` over the notifications of the layout context, which a view sets with
`setNotifications` from `useLayoutDynamicContext()`. Each is a `MessageSummary` —
`{id, sender, subject, preview, time, timeTitle?, unread?, meta?}` — and the badge counts the
unread ones. The bell stays hidden until they are set.

- `onItemClick(item)` and `onViewAll()` close the panel and then run, typically to navigate.
- `labels` translates the panel: `title`, `unread(count)`, `empty`, `more(hidden)`, `viewAll`,
  `close`.

An application that keeps its notifications elsewhere passes its own panel as `Component`, which
gets `{open, onClose}`, and the badge as `count`. The bell then always shows. The panel can be the
exported `NotificationsPanel` over the application's own items:

```tsx
import {DashboardLayout, NotificationsPanel, type NotificationsComponentProps} from 'habarico';

const InboxPanel = ({open, onClose}: NotificationsComponentProps) => {
  const {unread, open: openMessage} = useInbox(); // the application's own store
  return (
    <NotificationsPanel
      open={open}
      onClose={onClose}
      items={unread}
      onItemClick={(message) => {
        onClose();
        openMessage(message.id);
      }}
    />
  );
};

<DashboardLayout notifications={{Component: InboxPanel, count: unreadCount, tooltip: 'Inbox'}}>
  {children}
</DashboardLayout>;
```

## The two contexts behind it

The layout reads its user, its persisted settings and its portal targets from context, not from
props:

| Provider | Carries |
|---|---|
| `SettingsProvider` | Colour mode, contrast, page width, density — the user's presentation settings |
| `LayoutDynamicProvider` | `currentUser`, breadcrumbs, notifications and the title / actions portal refs |

`LayoutProvider` composes both and is what the dashboard shell needs; the lighter `AuthLayout` and
`SimpleLayout` need only `SettingsProvider`. On the schema path
[SchemaAdmin](../base-components/schema-admin.md) sets all of this up — you pass
`LogoComponent`, `marketingFooter`, `statusFooter`, `header`, `arrangement` and `availableLanguages` to it
and it fills the slots.

## See also

- [Menu](../navigation-components/menu.md) — what fills the sidebar
- [DashboardContent](./dashboard-content.md) — the content container inside the shell
- [SchemaAdmin](../base-components/schema-admin.md) — `LayoutComponent`, `LogoComponent`, `marketingFooter`, `statusFooter`, `header`
