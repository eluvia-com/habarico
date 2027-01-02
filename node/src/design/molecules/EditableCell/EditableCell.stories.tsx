import React, {useState} from 'react';
import {Box, Button, Popover, Stack, TextField} from '@mui/material';
import {Meta, StoryObj} from '@storybook/react-vite';
import {padDecorator} from '../../_storyKit';
import {EditableCell} from './EditableCell';

const format = (value: number | null) => (value == null ? '' : value.toLocaleString('en-US'));

type EditorProps = {
  anchor: HTMLElement | null;
  value: number | null;
  onSave: (value: number | null) => void;
  onClose: () => void;
};

/** A popover editor anchored to the clicked cell. */
const Editor = ({anchor, value, onSave, onClose}: EditorProps) => {
  const [draft, setDraft] = useState(value == null ? '' : String(value));
  return (
    <Popover
      open={!!anchor}
      anchorEl={anchor}
      onClose={onClose}
      anchorOrigin={{vertical: 'bottom', horizontal: 'right'}}
      transformOrigin={{vertical: 'top', horizontal: 'right'}}
    >
      <Stack
        component={'form'}
        direction={'row'}
        spacing={1}
        sx={{p: 1.5}}
        onSubmit={(event) => {
          event.preventDefault();
          onSave(draft === '' ? null : Number(draft));
        }}
      >
        <TextField
          autoFocus
          size={'small'}
          type={'number'}
          label={'Amount'}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <Button type={'submit'} variant={'contained'}>
          Save
        </Button>
      </Stack>
    </Popover>
  );
};

const PopoverDemo = ({align}: {align: 'left' | 'right'}) => {
  const [saved] = useState<number | null>(1200);
  const [value, setValue] = useState<number | null>(1200);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <Box sx={{width: 160}}>
      <EditableCell
        value={format(value)}
        aria-label={`Rent Jan: ${format(value) || 'empty'}`}
        onClick={setAnchor}
        changed={value !== saved}
        align={align}
      />
      {anchor && (
        <Editor
          anchor={anchor}
          value={value}
          onClose={() => setAnchor(null)}
          onSave={(next) => {
            setValue(next);
            setAnchor(null);
          }}
        />
      )}
    </Box>
  );
};

const meta = {
  title: 'design/molecules/EditableCell',
  component: EditableCell,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The standard look of an editable cell in a table or grid: a dashed primary frame on a ' +
          'faint primary surface, stronger on hover, solid while focused, and a solid frame on a ' +
          'stronger surface once the value is `changed` but not saved. It is a button that hands ' +
          'itself to `onClick`, so the caller anchors its own editor — typically a popover — and ' +
          'keeps the value. `PeriodTable` draws its editable cells with it, and `DataGrid` draws ' +
          'the same frame on MUI X `editable` columns (`editableCellFrameSx` and friends in ' +
          '`utils/editableCell` share it).',
      },
      source: {
        transform: (_code: string, {args}: {args: {align?: string}}) =>
          `<EditableCell\n  value={format(value)}\n  aria-label={\`Rent Jan: \${format(value)}\`}\n  onClick={setAnchor}\n  changed={value !== saved}\n  align="${args.align ?? 'right'}"\n/>`,
      },
    },
    controls: {include: ['align']},
  },
  argTypes: {align: {control: 'inline-radio', options: ['left', 'right']}},
  args: {align: 'right', value: '', 'aria-label': '', onClick: () => undefined},
  decorators: [padDecorator],
} satisfies Meta<typeof EditableCell>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Click the cell to edit the value in a popover; a saved change stays marked as changed. */
export const Playground: Story = {
  render: (args) => <PopoverDemo align={args.align ?? 'right'} />,
};

/** The states side by side: at rest, empty, changed and disabled. */
export const States: Story = {
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <Stack direction={'row'} spacing={2} sx={{width: 560}}>
      <EditableCell value={'1,200'} aria-label={'At rest'} onClick={() => undefined} />
      <EditableCell value={''} aria-label={'Empty'} onClick={() => undefined} />
      <EditableCell value={'1,450'} aria-label={'Changed'} onClick={() => undefined} changed />
      <EditableCell value={'980'} aria-label={'Disabled'} onClick={() => undefined} disabled />
    </Stack>
  ),
};
