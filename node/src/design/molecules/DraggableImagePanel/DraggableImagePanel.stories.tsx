import React, {useState} from 'react';
import {Grid, IconButton, Typography} from '@mui/material';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {padDecorator} from '../../_storyKit';
import {Icon, IconType} from '../../atoms/Icon';
import {DraggableImagePanel} from './DraggableImagePanel';

/** Stable placeholder images, one per demo photo. */
const SAMPLE_SRC = (seed: string) => `https://picsum.photos/seed/habarico-${seed}/400/400`;

type Photo = {id: number; name: string};

const INITIAL_PHOTOS: Photo[] = [
  {id: 1, name: 'Living room'},
  {id: 2, name: 'Kitchen'},
  {id: 3, name: 'Bedroom'},
  {id: 4, name: 'Bathroom'},
];

// The class every grid item carries; a drag moves these items within their `Grid container`.
const ITEM_CLASS = 'DraggableImagePanelStory-item';

/** A reorderable gallery: a drop moves the photo in local state, so the grid is a real target. */
const GalleryDemo = () => {
  const [photos, setPhotos] = useState(INITIAL_PHOTOS);

  const move = (id: number, index: number) =>
    setPhotos((current) => {
      const from = current.findIndex((photo) => photo.id === id);
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(index, 0, moved);
      return next;
    });

  return (
    <Grid container spacing={2} sx={{width: 560}}>
      {photos.map((photo, index) => (
        <Grid size={6} key={photo.id} className={ITEM_CLASS}>
          <DraggableImagePanel
            src={SAMPLE_SRC(String(photo.id))}
            alt={photo.name}
            draggable
            index={index}
            onDropItem={(dropIndex) => move(photo.id, dropIndex)}
            itemClassName={ITEM_CLASS}
            labels={{dragHandle: 'Drag to reorder'}}
            variant={'outlined'}
            hoverable={false}
            actions={
              <IconButton size={'small'} aria-label={'Delete'}>
                <Icon icon={IconType.Delete} width={18} />
              </IconButton>
            }
          >
            <Typography variant={'body2'}>{photo.name}</Typography>
          </DraggableImagePanel>
        </Grid>
      ))}
    </Grid>
  );
};

const meta = {
  title: 'design/molecules/DraggableImagePanel',
  component: DraggableImagePanel,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'An `ImagePanel` that reorders by dragging, with mouse or touch. Put each panel in its own ' +
          'item of a MUI `Grid container` and give every item the class passed as ' +
          '`itemClassName`: while a panel is dragged, its item moves before the one under the ' +
          'pointer and the panel is highlighted; on the drop `onDropItem` gets the slot it landed ' +
          'in, when other than `index`. With `draggable` a drag handle leads the actions, named by ' +
          '`labels.dragHandle`. It takes no record and no data context — the caller maps the slot ' +
          'to its data.',
      },
      source: {
        code: `<Grid container spacing={2}>
  {photos.map((photo, index) => (
    <Grid size={6} key={photo.id} className="gallery-item">
      <DraggableImagePanel
        src={photo.url}
        alt={photo.name}
        draggable
        index={index}
        onDropItem={(dropIndex) => move(photo.id, dropIndex)}
        itemClassName="gallery-item"
        actions={<IconButton aria-label="Delete">…</IconButton>}
      >
        <Typography variant="body2">{photo.name}</Typography>
      </DraggableImagePanel>
    </Grid>
  ))}
</Grid>`,
      },
    },
    controls: {include: []},
  },
  decorators: [padDecorator],
} satisfies Meta<typeof DraggableImagePanel>;

export default meta;

type Story = StoryObj;

/** Drag a photo onto another one to reorder the gallery. */
export const Default: Story = {
  render: (_args) => <GalleryDemo />,
};
