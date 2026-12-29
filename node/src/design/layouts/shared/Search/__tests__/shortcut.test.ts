import {afterEach, describe, expect, it, vi} from 'vitest';
import {getSearchShortcutLabel} from '../shortcut';

const onPlatform = (platform: string) =>
  vi.spyOn(navigator, 'platform', 'get').mockReturnValue(platform);

describe('getSearchShortcutLabel', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each(['MacIntel', 'iPhone', 'iPad'])('shows the Command glyph on %s', (platform) => {
    onPlatform(platform);
    expect(getSearchShortcutLabel()).toBe('⌘K');
  });

  it.each(['Win32', 'Linux x86_64'])('shows Ctrl+K on %s', (platform) => {
    onPlatform(platform);
    expect(getSearchShortcutLabel()).toBe('Ctrl+K');
  });
});
