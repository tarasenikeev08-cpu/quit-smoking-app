/**
 * Failure handling: what happens to the user's data when storage misbehaves or
 * the device clock is wrong. The device copy is the only copy, so none of these
 * may ever overwrite or distort it.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import {CORRUPT_KEY, STORE_KEY, useStore} from '../src/store';
import {currentStreakDays, heldOn} from '../src/lib/streak';

const at = (y: number, mo: number, d: number, h = 12) => new Date(y, mo - 1, d, h);
const flush = () => new Promise<void>(r => setImmediate(() => r()));
const S = () => useStore.getState();
const streak = () => currentStreakDays(S().streak, S().today);

const SAVED = JSON.stringify({
  version: 1,
  state: {
    onboarded: true,
    habit: {type: 'cigarettes', amountPerDay: 20, unitsPerPack: 20, pricePerPack: 15, currencySymbol: '$'},
    quitDate: '2026-10-01',
    streak: {streakStart: '2026-10-01', bankedDays: 0, bestLifetime: 40},
    ledger: [],
    lastHeldAt: '2026-11-09',
    journal: [],
    equipped: 'puff',
    isPremium: false,
  },
});

beforeEach(async () => {
  jest.useFakeTimers({doNotFake: ['setImmediate', 'nextTick', 'queueMicrotask']});
  jest.setSystemTime(at(2026, 11, 10));
  await flush();
  useStore.setState({hydrated: false, loadFailed: false});
  S().resetAll();
  await flush();
  await AsyncStorage.clear();
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('storage failures', () => {
  test('a failed read never overwrites the saved data, and can be retried', async () => {
    await AsyncStorage.setItem(STORE_KEY, SAVED);
    (AsyncStorage.getItem as jest.Mock).mockRejectedValueOnce(new Error('disk busy'));
    await useStore.persist.rehydrate();
    await flush();
    expect(await AsyncStorage.getItem(STORE_KEY)).toBe(SAVED);
    expect(S().loadFailed).toBe(true);
    expect(S().hydrated).toBe(false);

    await S().retryLoad();
    expect(S().loadFailed).toBe(false);
    expect(S().hydrated).toBe(true);
    expect(S().onboarded).toBe(true);
    expect(streak()).toBe(40);
  });

  test('unreadable JSON is set aside, not destroyed, and the app still starts', async () => {
    await AsyncStorage.setItem(STORE_KEY, '{"version":1,"state":{"onb');
    await useStore.persist.rehydrate();
    await flush();
    expect(S().hydrated).toBe(true);
    expect(S().onboarded).toBe(false);
    expect(await AsyncStorage.getItem(CORRUPT_KEY)).toBe('{"version":1,"state":{"onb');
  });

  test('a failed write does not crash, and the next one saves everything', async () => {
    await AsyncStorage.setItem(STORE_KEY, SAVED);
    await useStore.persist.rehydrate();
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(new Error('disk full'));
    S().markHeld();
    await flush();
    S().logEntry({craving: 2, triggers: [], mood: 4});
    await flush();
    const disk = JSON.parse((await AsyncStorage.getItem(STORE_KEY)) as string).state;
    expect(disk.lastHeldAt).toBe('2026-11-10');
    expect(disk.journal).toHaveLength(1);
  });

  test('delete my data still clears everything if one storage call fails', async () => {
    await AsyncStorage.setItem(STORE_KEY, SAVED);
    await useStore.persist.rehydrate();
    (AsyncStorage.removeItem as jest.Mock).mockRejectedValueOnce(new Error('nope'));
    await S().deleteAllData();
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
    expect(S().onboarded).toBe(false);
  });
});

describe('a wrong device clock', () => {
  test('starting the app with the clock years behind does not inflate the streak later', async () => {
    await AsyncStorage.setItem(STORE_KEY, SAVED);
    jest.setSystemTime(at(2020, 1, 1));
    await useStore.persist.rehydrate();
    await flush();
    expect(streak()).toBe(0);
    jest.setSystemTime(at(2026, 11, 10)); // clock corrected
    S().syncToday();
    expect(streak()).toBe(40);
  });

  test('a hold logged with the clock far ahead does not lock out future holds', () => {
    expect(heldOn('2027-11-10', '2026-11-10')).toBe(false);
    useStore.setState({onboarded: true, lastHeldAt: '2027-11-10'});
    S().markHeld();
    expect(S().lastHeldAt).toBe('2026-11-10');
  });

  test('flying west does not re-open a day already held', () => {
    expect(heldOn('2026-11-11', '2026-11-10')).toBe(true);
    expect(heldOn('2026-11-10', '2026-11-10')).toBe(true);
    expect(heldOn('2026-11-09', '2026-11-10')).toBe(false);
    expect(heldOn(null, '2026-11-10')).toBe(false);
  });
});
