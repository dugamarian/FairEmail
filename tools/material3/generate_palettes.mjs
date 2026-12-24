/*
 * Generate the Material 3 color roles for all static themes
 *
 * Each theme keeps the hues it always had, but all other colors are being derived
 * from these hues using the Material 3 tonal palettes (HCT color space).
 *
 *     npm install @material/material-color-utilities@0.4.0 esbuild
 *     npx esbuild tools/material3/generate_palettes.mjs --bundle --platform=node --outfile=generate.cjs
 *     node generate.cjs app/src/main/res/values/styles_palettes.xml
 *
 * https://github.com/material-foundation/material-color-utilities (Apache License 2.0)
 */

import fs from 'fs';
import {
    DynamicScheme, Hct, MaterialDynamicColors, TonalPalette, Variant, argbFromHex, hexFromArgb
} from '@material/material-color-utilities';

// Theme attribute: Material color role
const ROLES = {
    colorPrimary: 'primary',
    colorOnPrimary: 'onPrimary',
    colorPrimaryInverse: 'inversePrimary',
    colorPrimaryContainer: 'primaryContainer',
    colorOnPrimaryContainer: 'onPrimaryContainer',
    colorPrimaryFixed: 'primaryFixed',
    colorPrimaryFixedDim: 'primaryFixedDim',
    colorOnPrimaryFixed: 'onPrimaryFixed',
    colorOnPrimaryFixedVariant: 'onPrimaryFixedVariant',
    colorSecondary: 'secondary',
    colorOnSecondary: 'onSecondary',
    colorSecondaryContainer: 'secondaryContainer',
    colorOnSecondaryContainer: 'onSecondaryContainer',
    colorSecondaryFixed: 'secondaryFixed',
    colorSecondaryFixedDim: 'secondaryFixedDim',
    colorOnSecondaryFixed: 'onSecondaryFixed',
    colorOnSecondaryFixedVariant: 'onSecondaryFixedVariant',
    colorTertiary: 'tertiary',
    colorOnTertiary: 'onTertiary',
    colorTertiaryContainer: 'tertiaryContainer',
    colorOnTertiaryContainer: 'onTertiaryContainer',
    colorTertiaryFixed: 'tertiaryFixed',
    colorTertiaryFixedDim: 'tertiaryFixedDim',
    colorOnTertiaryFixed: 'onTertiaryFixed',
    colorOnTertiaryFixedVariant: 'onTertiaryFixedVariant',
    'android:colorBackground': 'surface',
    colorOnBackground: 'onSurface',
    colorSurface: 'surface',
    colorOnSurface: 'onSurface',
    colorSurfaceVariant: 'surfaceVariant',
    colorOnSurfaceVariant: 'onSurfaceVariant',
    colorSurfaceInverse: 'inverseSurface',
    colorOnSurfaceInverse: 'inverseOnSurface',
    colorSurfaceBright: 'surfaceBright',
    colorSurfaceDim: 'surfaceDim',
    colorSurfaceContainer: 'surfaceContainer',
    colorSurfaceContainerLow: 'surfaceContainerLow',
    colorSurfaceContainerHigh: 'surfaceContainerHigh',
    colorSurfaceContainerLowest: 'surfaceContainerLowest',
    colorSurfaceContainerHighest: 'surfaceContainerHighest',
    colorOutline: 'outline',
    colorOutlineVariant: 'outlineVariant',
    colorError: 'error',
    colorOnError: 'onError',
    colorErrorContainer: 'errorContainer',
    colorOnErrorContainer: 'onErrorContainer',
};

// Themes with two colors use the tertiary color (the old accent color) for accents
const DUOTONE = {
    colorAccent: '?attr/colorTertiary',
    colorUnreadHighlight: '?attr/colorTertiary',
    colorFabForeground: '?attr/colorOnTertiaryContainer',
    colorFabBackground: '?attr/colorTertiaryContainer',
    'android:textColorLink': '?attr/colorTertiary',
};

// Surfaces for AMOLED screens: https://m3.material.io/styles/color/roles
const BLACK = {
    'android:colorBackground': '@color/black',
    colorSurface: '@color/black',
    colorSurfaceDim: '@color/black',
    colorSurfaceContainerLowest: '@color/black',
};

const BLACK_TONES = {
    colorSurfaceContainerLow: 6,
    colorSurfaceContainer: 10,
    colorSurfaceContainerHigh: 14,
    colorSurfaceContainerHighest: 19,
    colorSurfaceBright: 22,
};

// https://github.com/altercation/solarized
const SOLARIZED_LIGHT = {
    'android:colorBackground': '#fdf6e3', // Base3
    colorSurface: '#fdf6e3',
    colorSurfaceBright: '#fdf6e3',
    colorSurfaceDim: '#ddd6c1',
    colorSurfaceContainerLowest: '#fffbf0',
    colorSurfaceContainerLow: '#f7f0dc',
    colorSurfaceContainer: '#eee8d5', // Base2
    colorSurfaceContainerHigh: '#e8e2ce',
    colorSurfaceContainerHighest: '#e2dcc8',
    colorOnSurface: '#073642', // Base02
    colorOnBackground: '#073642',
    colorOnSurfaceVariant: '#4a6068',
};

const SOLARIZED_DARK = {
    'android:colorBackground': '#002b36', // Base03
    colorSurface: '#002b36',
    colorSurfaceBright: '#1f515e',
    colorSurfaceDim: '#002b36',
    colorSurfaceContainerLowest: '#00212b',
    colorSurfaceContainerLow: '#04313d',
    colorSurfaceContainer: '#073642', // Base02
    colorSurfaceContainerHigh: '#0f404d',
    colorSurfaceContainerHighest: '#184b58',
    colorOnSurface: '#eee8d5', // Base2
    colorOnBackground: '#eee8d5',
    colorOnSurfaceVariant: '#a9b8b8',
    colorOutlineVariant: '#23535f',
};

// The highest contrast possible
const BLACK_AND_WHITE = {
    themeName: 'black',
    ...BLACK,
    colorPrimary: '@color/white',
    colorOnPrimary: '@color/black',
    colorOnSurface: '@color/white',
    colorOnBackground: '@color/white',
    colorOnSurfaceVariant: '@color/white',
    colorOutline: '@color/white',
    colorOutlineVariant: '#6b6b6b',
    colorAccent: '@color/white',
    colorRead: '@color/white',
    colorUnread: '@color/white',
    colorUnreadHighlight: '@color/white',
    colorBookmark: '@color/lightBluePrimary',
    'android:textColor': '@color/bw_textcolor',
    'android:textColorPrimary': '@color/bw_textcolor',
    'android:textColorPrimaryDisableOnly': '@color/bw_textcolor',
    'android:textColorSecondary': '@color/bw_textcolor',
    'android:textColorTertiary': '@color/bw_textcolor',
    'android:textColorPrimaryInverse': '@color/bw_textcolor_inverse',
    'android:textColorSecondaryInverse': '@color/bw_textcolor_inverse',
    'android:textColorTertiaryInverse': '@color/bw_textcolor_inverse',
    'android:textColorHint': '@color/bw_textcolor',
    'android:textColorHintInverse': '@color/bw_textcolor_inverse',
    'android:textColorAlertDialogListItem': '@color/bw_textcolor',
    'android:textColorLink': '@color/lightBluePrimary',
    'android:textColorLinkInverse': '@color/lightBluePrimary',
};

const C = 52; // chroma of the primary color
const T = 48; // chroma of the tertiary color

const BLUE = {hue: '#039be5', chroma: C};
const AMBER = {hue: '#ffa000', chroma: 60};
const YELLOW = {hue: '#fdd835', chroma: 60};
const PURPLE = {hue: '#8e24aa', chroma: C};
const RED = {hue: '#e53935', chroma: 64};
const GREEN = {hue: '#43a047', chroma: T};
const STEEL = {hue: '#4f7f9b', chroma: 24};
const GREY = {hue: '#7f7f7f', chroma: 0};
const SOLARIZED_BLUE = {hue: '#268bd2', chroma: C};
const SOLARIZED_YELLOW = {hue: '#b58900', chroma: 56};

const THEMES = [
    {name: 'BlueOrange', primary: BLUE, tertiary: AMBER, black: true},
    {name: 'OrangeBlue', primary: AMBER, tertiary: BLUE, black: true},
    {name: 'YellowPurple', primary: YELLOW, tertiary: PURPLE, black: true},
    {name: 'PurpleYellow', primary: PURPLE, tertiary: YELLOW, black: true},
    {name: 'RedGreen', primary: RED, tertiary: GREEN, black: true},
    {name: 'GreenRed', primary: GREEN, tertiary: RED, black: true},
    {name: 'GreySteelBlue', primary: STEEL, tertiary: STEEL, neutral: 2, mono: true, black: 'dark'},
    {name: 'Solarized', primary: SOLARIZED_BLUE, tertiary: SOLARIZED_YELLOW, light: SOLARIZED_LIGHT, dark: SOLARIZED_DARK},
    {style: 'AppThemeWhite', dark: null, primary: GREY, tertiary: AMBER, neutral: 0},
    {
        style: 'AppThemeBlank', dark: null, primary: GREY, tertiary: AMBER, neutral: 0,
        light: {
            'android:colorBackground': '@color/white',
            colorSurface: '@color/white',
            colorSurfaceBright: '@color/white',
            colorPageBackground: '@color/white',
            colorCardBackground: '?attr/colorSurfaceContainerLow',
        }
    },
    {style: 'AppThemeBlack', light: null, primary: GREY, tertiary: AMBER, neutral: 0, black: 'dark'},
    {
        style: 'AppThemeBlackAndWhite', light: null, primary: GREY, tertiary: BLUE, neutral: 0,
        dark: BLACK_AND_WHITE, tones: BLACK_TONES, mono: true
    },
];

const mdc = new MaterialDynamicColors();

function palette(color) {
    return TonalPalette.fromHueAndChroma(Hct.fromInt(argbFromHex(color.hue)).hue, color.chroma);
}

function scheme(theme, isDark) {
    const seed = Hct.fromInt(argbFromHex(theme.primary.hue));
    const grey = (theme.neutral === undefined ? 7 : theme.neutral);
    return new DynamicScheme({
        sourceColorHct: seed,
        variant: Variant.TONAL_SPOT,
        contrastLevel: 0,
        isDark: isDark,
        specVersion: '2021',
        primaryPalette: palette(theme.primary),
        secondaryPalette: TonalPalette.fromHueAndChroma(seed.hue, Math.min(theme.primary.chroma, 20)),
        tertiaryPalette: palette(theme.tertiary),
        neutralPalette: TonalPalette.fromHueAndChroma(seed.hue, grey),
        neutralVariantPalette: TonalPalette.fromHueAndChroma(seed.hue, grey * 1.5),
    });
}

function style(name, parent, items) {
    return `    <style name="${name}" parent="${parent}">\n` +
        Object.entries(items).map(([k, v]) => `        <item name="${k}">${v}</item>\n`).join('') +
        '    </style>\n';
}

const styles = [];
for (const theme of THEMES)
    for (const isDark of [false, true]) {
        const extra = theme[isDark ? 'dark' : 'light'];
        if (extra === null)
            continue;

        const s = scheme(theme, isDark);
        const blackItems = {
            themeName: 'black', ...BLACK,
            ...Object.fromEntries(Object.entries(BLACK_TONES).map(([k, t]) => [k, hexFromArgb(s.neutralPalette.tone(t))]))
        };

        const items = {
            ...Object.fromEntries(Object.entries(ROLES).map(([attr, role]) => [attr, hexFromArgb(mdc[role]().getArgb(s))])),
            ...(theme.mono ? {} : DUOTONE),
            ...(theme.tones ? blackItems : {}),
            ...(isDark && theme.black === 'dark' ? blackItems : {}),
            ...(extra || {}),
        };

        const base = (theme.style ? theme.style : `AppTheme${theme.name}`);
        const name = (theme.style ? base : base + (isDark ? 'Dark' : 'Light'));
        styles.push(style(name, isDark ? 'AppThemeBaseDark' : 'AppThemeBaseLight', items));
        if (isDark && theme.black === true)
            styles.push(style(base + 'Black', name, blackItems));
    }

fs.writeFileSync(process.argv[2],
    '<?xml version="1.0" encoding="utf-8"?>\n' +
    '<!-- Generated by tools/material3/generate_palettes.mjs, do not edit -->\n' +
    '<resources>\n' + styles.join('\n') + '</resources>\n');
