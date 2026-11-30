import React from 'react';
import {describe, expect, it} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen} from '@testing-library/react';
import {SearchField} from '../SearchField';

const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={createLightTheme()}>{children}</ThemeProvider>
);

describe('SearchField', () => {
  it('keeps the browser from rewriting or suggesting the search term', () => {
    render(<SearchField placeholder={'Search'} />, {wrapper});
    const input = screen.getByPlaceholderText('Search');
    expect(input).toHaveAttribute('type', 'search');
    expect(input).toHaveAttribute('autocomplete', 'off');
    expect(input).toHaveAttribute('autocorrect', 'off');
    expect(input).toHaveAttribute('autocapitalize', 'off');
    expect(input).toHaveAttribute('spellcheck', 'false');
  });

  it('lets the caller turn one of them back on and add its own attributes', () => {
    render(
      <SearchField
        placeholder={'Search'}
        slotProps={{htmlInput: {spellCheck: true, maxLength: 40}}}
      />,
      {wrapper}
    );
    const input = screen.getByPlaceholderText('Search');
    expect(input).toHaveAttribute('spellcheck', 'true');
    expect(input).toHaveAttribute('maxlength', '40');
    expect(input).toHaveAttribute('autocomplete', 'off');
  });

  it('applies slotProps.htmlInput given as a function of the owner state', () => {
    render(
      <SearchField
        placeholder={'Search'}
        size={'small'}
        slotProps={{htmlInput: ({size}) => ({maxLength: size === 'small' ? 20 : 40})}}
      />,
      {wrapper}
    );
    const input = screen.getByPlaceholderText('Search');
    expect(input).toHaveAttribute('maxlength', '20');
    expect(input).toHaveAttribute('autocomplete', 'off');
  });
});
