import React from 'react';
import {ListContextProvider, ResourceContextProvider, useInput} from 'react-admin';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {FilterLiveDiv} from '../FilterLiveDiv';

const DEBOUNCE = 500;

type Filters = Record<string, unknown>;

const SearchBox = () => {
  const {field} = useInput({source: 'search'});
  return <input aria-label={'Search'} {...field} value={field.value ?? ''} />;
};

// A list whose filters change only when the test says so, the way a real list applies them some
// time after `setFilters` was called.
const List = ({filterValues, setFilters}: {filterValues: Filters; setFilters: () => void}) => (
  <ResourceContextProvider value={'products'}>
    <ListContextProvider value={{filterValues, setFilters} as never}>
      <FilterLiveDiv>
        <SearchBox />
      </FilterLiveDiv>
    </ListContextProvider>
  </ResourceContextProvider>
);

const renderFilter = async () => {
  const setFilters = vi.fn();
  const {rerender} = render(<List filterValues={{}} setFilters={setFilters} />);
  // The form reports itself valid only after its first asynchronous validation.
  await act(async () => undefined);
  const input = screen.getByLabelText('Search') as HTMLInputElement;

  return {
    input,
    setFilters,
    type: (text: string) => fireEvent.change(input, {target: {value: text}}),
    waitForSubmit: () => act(() => vi.advanceTimersByTime(DEBOUNCE)),
    listApplies: (filterValues: Filters) =>
      rerender(<List filterValues={filterValues} setFilters={setFilters} />),
  };
};

describe('FilterLiveDiv', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('submits the typed text once the user pauses', async () => {
    const {type, waitForSubmit, setFilters} = await renderFilter();
    type('Zoë');
    expect(setFilters).not.toHaveBeenCalled();
    waitForSubmit();
    expect(setFilters).toHaveBeenCalledTimes(1);
    expect(setFilters).toHaveBeenLastCalledWith({search: 'Zoë'});
  });

  it('keeps the text typed while the list was applying the previous submit', async () => {
    const {input, type, waitForSubmit, listApplies, setFilters} = await renderFilter();
    type('Zoë');
    waitForSubmit();
    type('Zoë Mül');
    listApplies({search: 'Zoë'});
    expect(input.value).toBe('Zoë Mül');

    waitForSubmit();
    expect(setFilters).toHaveBeenLastCalledWith({search: 'Zoë Mül'});
    listApplies({search: 'Zoë Mül'});
    expect(input.value).toBe('Zoë Mül');
  });

  it('takes over filters set from outside the form', async () => {
    const {input, listApplies} = await renderFilter();
    listApplies({search: 'Saved query'});
    expect(input.value).toBe('Saved query');
  });

  it('clears the input when the filters are reset after a search', async () => {
    const {input, type, waitForSubmit, listApplies} = await renderFilter();
    type('Zoë');
    waitForSubmit();
    listApplies({search: 'Zoë'});

    listApplies({});
    expect(input.value).toBe('');
  });

  it('takes over outside filters after an edit that changed nothing', async () => {
    const {input, type, waitForSubmit, listApplies} = await renderFilter();
    type('Z');
    type('');
    waitForSubmit();

    listApplies({search: 'Saved query'});
    expect(input.value).toBe('Saved query');
  });

  it('takes over outside filters once the typed text was submitted', async () => {
    const {input, type, waitForSubmit, listApplies} = await renderFilter();
    type('Zoë');
    waitForSubmit();

    listApplies({search: 'Saved query'});
    expect(input.value).toBe('Saved query');
    listApplies({});
    expect(input.value).toBe('');
  });
});
