import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {varAlpha} from '@design/theme/utils';
import {ThemeProvider} from '@mui/material';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {EditableCell} from '../EditableCell';

const theme = createLightTheme();
const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

describe('EditableCell', () => {
  it('is a button that hands over itself as the editor anchor', async () => {
    const onClick = vi.fn();
    render(<EditableCell aria-label={'Rent Jan: 1,200'} value={'1,200'} onClick={onClick} />, {
      wrapper,
    });
    const cell = screen.getByRole('button', {name: 'Rent Jan: 1,200'});
    expect(cell).toHaveTextContent('1,200');
    await userEvent.click(cell);
    expect(onClick).toHaveBeenCalledWith(cell);
  });

  it('draws a dashed frame, and a solid one once changed', () => {
    const {rerender} = render(<EditableCell aria-label={'Rent'} value={'1'} onClick={vi.fn()} />, {
      wrapper,
    });
    const cell = screen.getByRole('button', {name: 'Rent'});
    expect(cell).toHaveStyle({borderStyle: 'dashed'});
    rerender(<EditableCell aria-label={'Rent'} value={'1'} onClick={vi.fn()} changed />);
    expect(cell).toHaveStyle({
      borderStyle: 'solid',
      backgroundColor: varAlpha(theme.palette.primary.mainChannel, 0.16),
    });
  });

  it('aligns the value to the given side', () => {
    render(<EditableCell aria-label={'Name'} value={'Roof'} onClick={vi.fn()} align={'left'} />, {
      wrapper,
    });
    expect(screen.getByRole('button', {name: 'Name'})).toHaveStyle({justifyContent: 'flex-start'});
  });
});
