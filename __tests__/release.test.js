/** Things that would only be noticed at submission time. */
import fs from 'fs';
import path from 'path';
import {version} from '../package.json';

const read = p => fs.readFileSync(path.resolve(__dirname, '..', p), 'utf8');

test('the version shown in Settings matches the iOS and Android builds', () => {
  const ios = [...read('ios/QuitSmokingApp.xcodeproj/project.pbxproj').matchAll(/MARKETING_VERSION = ([^;]+);/g)];
  expect(ios.length).toBeGreaterThan(0);
  ios.forEach(m => expect(m[1]).toBe(version));
  expect(read('android/app/build.gradle')).toContain(`versionName "${version}"`);
});

test('the installed app is called Ember, with an icon', () => {
  expect(read('ios/QuitSmokingApp/Info.plist')).toMatch(/CFBundleDisplayName<\/key>\s*<string>Ember</);
  expect(read('android/app/src/main/res/values/strings.xml')).toContain('>Ember<');
  const set = 'ios/QuitSmokingApp/Images.xcassets/AppIcon.appiconset/';
  const {images} = JSON.parse(read(set + 'Contents.json'));
  images.forEach(i => expect(fs.existsSync(path.resolve(__dirname, '..', set + i.filename))).toBe(true));
});

test('release Android builds still request no network access', () => {
  expect(read('android/app/src/main/AndroidManifest.xml')).not.toContain('android.permission.');
});
