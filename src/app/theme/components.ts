import type { Components, Theme } from '@mui/material/styles';
import { fadeInUp, helperTextIn, REDUCED_MOTION_QUERY } from '@shared/theme';

/** Valores del tema como variables CSS (respetan el esquema de color de cada subárbol). */
const vars = (theme: Theme) => theme.vars ?? theme;

const fieldTransition = (theme: Theme, properties: string[]) =>
  theme.transitions.create(properties, {
    duration: theme.alexia.motion.duration.field,
    easing: theme.alexia.motion.easing.out,
  });

/** Transición de color al cambiar de modo o de paleta (200 ms; nunca `all`). */
const colorTransition = (theme: Theme) =>
  theme.transitions.create(['background-color', 'color', 'border-color'], {
    duration: 200,
    easing: theme.alexia.motion.easing.out,
  });

/** Estilos por defecto de los componentes MUI para toda la app. */
export const components: Components<Theme> = {
  MuiCssBaseline: {
    styleOverrides: {
      body: ({ theme }: { theme: Theme }) => ({
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
        // Cambio de modo o de paleta: los colores se funden, sin mover el layout.
        transition: colorTransition(theme),
      }),
      // Garantía global: ninguna animación o transición se reproduce con movimiento reducido.
      [REDUCED_MOTION_QUERY]: {
        '*, *::before, *::after': {
          animationDuration: '0.01ms !important',
          animationIterationCount: '1 !important',
          transitionDuration: '0.01ms !important',
          scrollBehavior: 'auto !important',
        },
      },
    },
  },
  MuiButton: {
    defaultProps: { disableElevation: true, variant: 'contained' },
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: theme.alexia.radius.sm + 2,
        minHeight: 40,
        paddingInline: theme.spacing(2.5),
        transition: fieldTransition(theme, ['transform', 'box-shadow', 'background-color', 'border-color', 'color']),
        '&:active:not(.Mui-disabled)': { transform: 'scale(0.98)' },
        '&.Mui-focusVisible': {
          outline: `2px solid ${vars(theme).palette.primary.main}`,
          outlineOffset: 2,
        },
      }),
      sizeLarge: ({ theme }) => ({
        minHeight: theme.alexia.layout.touchTarget + 4,
        fontSize: '0.9375rem',
      }),
      contained: ({ theme }) => ({
        '&.MuiButton-colorPrimary:hover': {
          backgroundColor: vars(theme).palette.primary.main,
          boxShadow: `0 10px 24px -8px ${theme.alpha(vars(theme).palette.primary.main, 0.6)}`,
          transform: 'translateY(-1px)',
        },
        '&.MuiButton-colorPrimary:active:not(.Mui-disabled)': { transform: 'translateY(0) scale(0.98)', boxShadow: 'none' },
      }),
      outlined: ({ theme }) => ({
        borderColor: vars(theme).palette.divider,
        backgroundColor: vars(theme).palette.background.paper,
        '&:hover': {
          borderColor: vars(theme).palette.primary.light,
          boxShadow: theme.alexia.elevation.sm,
          transform: 'translateY(-1px)',
        },
      }),
    },
  },
  MuiIconButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        '&.Mui-focusVisible': { outline: `2px solid ${vars(theme).palette.primary.main}`, outlineOffset: 1 },
      }),
    },
  },
  MuiTextField: {
    defaultProps: { size: 'small', fullWidth: true },
    styleOverrides: {
      root: ({ theme }) => ({
        // Campo válido: lo marca FormTextField con la clase is-valid.
        '&.is-valid .MuiOutlinedInput-root:not(.Mui-focused) .MuiOutlinedInput-notchedOutline': {
          borderColor: vars(theme).palette.success.main,
        },
      }),
    },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: theme.alexia.radius.sm + 2,
        backgroundColor: vars(theme).palette.background.paper,
        transition: fieldTransition(theme, ['box-shadow']),
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: vars(theme).palette.divider,
          transition: fieldTransition(theme, ['border-color']),
        },
        '&:hover:not(.Mui-disabled):not(.Mui-error):not(.Mui-focused) .MuiOutlinedInput-notchedOutline': {
          borderColor: vars(theme).palette.primary.light,
        },
        '&.Mui-focused': { boxShadow: `0 0 0 4px ${theme.alpha(vars(theme).palette.primary.main, 0.18)}` },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 1, borderColor: vars(theme).palette.primary.main },
        '&.Mui-error.Mui-focused': { boxShadow: theme.alexia.elevation.errorRing },
        '& .MuiInputAdornment-positionStart': {
          color: vars(theme).palette.text.secondary,
          transition: fieldTransition(theme, ['color']),
        },
        '&.Mui-focused .MuiInputAdornment-positionStart': { color: vars(theme).palette.primary.main },
      }),
      input: {
        '&:-webkit-autofill': { borderRadius: 'inherit' },
      },
      sizeSmall: {},
    },
  },
  MuiInputLabel: {
    styleOverrides: {
      root: ({ theme }) => ({
        fontWeight: 500,
        color: vars(theme).palette.text.secondary,
        '&.Mui-focused': { color: vars(theme).palette.primary.main },
        '&.Mui-error': { color: vars(theme).palette.statusText.error },
      }),
      asterisk: ({ theme }) => ({ color: vars(theme).palette.statusText.error }),
    },
  },
  MuiFormHelperText: {
    styleOverrides: {
      root: ({ theme }) => ({
        marginInline: 2,
        marginTop: theme.spacing(0.75),
        fontSize: '0.8125rem',
        '&.Mui-error': {
          color: vars(theme).palette.statusText.error,
          animation: `${helperTextIn} ${theme.alexia.motion.duration.field}ms ${theme.alexia.motion.easing.out}`,
        },
      }),
    },
  },
  MuiCheckbox: {
    styleOverrides: {
      root: ({ theme }) => ({
        // 10px de padding + icono de 24px = área táctil de 44px.
        padding: 10,
        color: vars(theme).palette.text.secondary,
        '&.Mui-focusVisible': { outline: `2px solid ${vars(theme).palette.primary.main}`, outlineOffset: -6, borderRadius: 10 },
      }),
    },
  },
  MuiFormControlLabel: {
    styleOverrides: {
      label: { fontSize: '0.875rem' },
    },
  },
  MuiLink: {
    defaultProps: { underline: 'hover' },
    styleOverrides: {
      root: ({ theme }) => ({
        fontWeight: 600,
        borderRadius: 4,
        textUnderlineOffset: 3,
        '&:focus-visible': { outline: `2px solid ${vars(theme).palette.primary.main}`, outlineOffset: 2 },
      }),
    },
  },
  MuiAlert: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: theme.alexia.radius.md,
        alignItems: 'flex-start',
        animation: `${fadeInUp} ${theme.alexia.motion.duration.field + 40}ms ${theme.alexia.motion.easing.out}`,
        '--alexia-enter-offset': '-4px',
      }),
      standard: ({ theme }) => ({ border: '1px solid', borderColor: vars(theme).palette.divider }),
      message: { fontSize: '0.875rem' },
    },
  },
  MuiAlertTitle: {
    styleOverrides: {
      root: { fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 },
    },
  },
  MuiDivider: {
    styleOverrides: {
      withChildren: ({ theme }) => ({
        color: vars(theme).palette.text.secondary,
        fontSize: '0.8125rem',
      }),
    },
  },
  MuiCircularProgress: {
    defaultProps: { thickness: 4.5 },
  },
  MuiPaper: {
    defaultProps: { elevation: 0 },
    styleOverrides: {
      root: ({ theme }) => ({
        border: `1px solid ${vars(theme).palette.divider}`,
        transition: [colorTransition(theme), theme.transitions.create('box-shadow')].join(','),
      }),
    },
  },
  MuiTableCell: {
    styleOverrides: {
      head: { fontWeight: 600 },
    },
  },
  MuiDialog: {
    defaultProps: { fullWidth: true, maxWidth: 'sm' },
    styleOverrides: {
      paper: ({ theme }) => ({ borderRadius: theme.alexia.radius.md }),
    },
  },
  MuiMenu: {
    styleOverrides: {
      paper: ({ theme }) => ({ borderRadius: theme.alexia.radius.md, boxShadow: theme.alexia.elevation.lg }),
    },
  },
  MuiTooltip: {
    styleOverrides: {
      tooltip: ({ theme }) => ({ borderRadius: theme.alexia.radius.sm, fontSize: '0.75rem', padding: theme.spacing(0.75, 1.25) }),
    },
  },
};
