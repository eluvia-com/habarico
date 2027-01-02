import React, {useEffect} from 'react';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen, waitFor, within} from '@testing-library/react';
import userEvent, {UserEvent} from '@testing-library/user-event';
import {HabaricoLogo} from '../../../atoms/HabaricoLogo';
import type {MessageSummary} from '../../../organisms/MessageListItem/types';
import {LayoutDynamicProvider, useLayoutDynamicContext} from '../../contexts/LayoutDynamicContext';
import {HeaderActionsPortal} from '../../shared/HeaderActions';
import {LayoutMenuItem, NotificationsComponentProps, NotificationsSlot} from '../../types';
import {DashboardLayout} from '../DashboardLayout';

const theme = createLightTheme();

const menuItems: LayoutMenuItem[] = [
  {title: 'Overview', href: '/overview', icon: null},
  {
    title: 'Catalog',
    href: '/catalog/products',
    icon: null,
    items: [
      {title: 'Products', href: '/catalog/products', icon: null},
      {title: 'Categories', href: '/catalog/categories', icon: null},
    ],
  },
];

const renderLayout = (initialPath: string) =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ThemeProvider theme={theme}>
        <Routes>
          <Route
            path="*"
            element={
              <DashboardLayout logo={{Component: HabaricoLogo}} menu={{items: menuItems}}>
                content
              </DashboardLayout>
            }
          />
        </Routes>
      </ThemeProvider>
    </MemoryRouter>
  );

// The desktop sidebar renders the same menu, so look inside the mobile drawer only.
const openDrawer = async (user: UserEvent) => {
  await user.click(screen.getByTestId(/^MenuOpen/).closest('button')!);
  return within(await screen.findByRole('presentation'));
};

describe('DashboardLayout mobile nav drawer', () => {
  it('stays open and expands a top-level item with children', async () => {
    renderLayout('/overview');
    const user = userEvent.setup();
    const drawer = await openDrawer(user);

    await user.click(drawer.getByRole('button', {name: 'Catalog'}));

    expect(screen.getByRole('presentation')).toBeInTheDocument();
    expect(drawer.getByRole('link', {name: 'Categories'})).toBeVisible();
  });

  it('closes after navigating through the logo', async () => {
    renderLayout('/overview');
    const user = userEvent.setup();
    const drawer = await openDrawer(user);

    await user.click(drawer.getAllByRole('link').find((a) => a.getAttribute('href') === '/')!);

    await waitFor(() => expect(screen.queryByRole('presentation')).not.toBeInTheDocument());
  });

  it('closes after clicking a leaf item', async () => {
    renderLayout('/catalog/products');
    const user = userEvent.setup();
    const drawer = await openDrawer(user);

    await user.click(drawer.getByRole('link', {name: 'Categories'}));

    await waitFor(() => expect(screen.queryByRole('presentation')).not.toBeInTheDocument());
  });
});

const notificationItems: MessageSummary[] = [
  {
    id: 1,
    sender: 'Order desk',
    subject: 'Order placed',
    preview: 'Waiting',
    time: '10:00',
    unread: true,
  },
  {id: 2, sender: 'Warehouse', subject: 'Order shipped', preview: 'On its way', time: '09:00'},
];

const SeedNotifications = ({children}: {children: React.ReactNode}) => {
  const {setNotifications} = useLayoutDynamicContext();
  useEffect(() => setNotifications(notificationItems), [setNotifications]);
  return <>{children}</>;
};

const renderWithNotifications = (notifications: NotificationsSlot) =>
  render(
    <MemoryRouter>
      <ThemeProvider theme={theme}>
        <LayoutDynamicProvider currentUser={null}>
          <SeedNotifications>
            <DashboardLayout notifications={notifications}>content</DashboardLayout>
          </SeedNotifications>
        </LayoutDynamicProvider>
      </ThemeProvider>
    </MemoryRouter>
  );

describe('DashboardLayout notifications slot', () => {
  it('counts the unread notifications of the context and closes on an item click', async () => {
    const onItemClick = vi.fn();
    renderWithNotifications({tooltip: 'Notifications', onItemClick});
    const user = userEvent.setup();
    const bell = await screen.findByRole('button', {name: 'Notifications'});
    expect(within(bell).getByText('1')).toBeInTheDocument();

    await user.click(bell);
    const dialog = await screen.findByRole('dialog', {name: 'Notifications'});
    await user.click(within(dialog).getByText('Order shipped'));

    expect(onItemClick).toHaveBeenCalledWith(notificationItems[1]);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('opens its own Component and shows its count', async () => {
    const Inbox = ({open, onClose}: NotificationsComponentProps) =>
      open ? (
        <div role={'dialog'} aria-label={'Inbox'}>
          <button onClick={onClose}>Done</button>
        </div>
      ) : null;
    renderWithNotifications({Component: Inbox, count: 7, tooltip: 'Inbox'});
    const user = userEvent.setup();
    const bell = screen.getByRole('button', {name: 'Inbox'});
    expect(within(bell).getByText('7')).toBeInTheDocument();

    await user.click(bell);
    await user.click(within(screen.getByRole('dialog', {name: 'Inbox'})).getByText('Done'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('DashboardLayout header slot', () => {
  it('places start after the page actions and search, end after the icons, before the account', async () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <LayoutDynamicProvider currentUser={null}>
            <DashboardLayout
              search={{Component: () => null, tooltip: 'Search'}}
              settings={{tooltip: 'Settings'}}
              account={{menuItems: [{title: 'Log out', tag: 'logout'}]}}
              header={{start: <span>Import running</span>, end: <button>Help</button>}}
            >
              <HeaderActionsPortal>
                <button>Edit</button>
              </HeaderActionsPortal>
            </DashboardLayout>
          </LayoutDynamicProvider>
        </ThemeProvider>
      </MemoryRouter>
    );
    const header = within(screen.getByRole('banner'));
    const buttons = header.getAllByRole('button');
    const sequence = [
      await header.findByRole('button', {name: 'Edit'}),
      header.getByRole('button', {name: 'Search'}),
      header.getByText('Import running'),
      header.getByRole('button', {name: 'Settings'}),
      header.getByRole('button', {name: 'Help'}),
      buttons[buttons.length - 1],
    ];

    expect(sequence.at(-1)).not.toBe(sequence.at(-2));
    sequence.slice(1).forEach((element, index) => {
      expect(
        sequence[index].compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    });
  });
});
