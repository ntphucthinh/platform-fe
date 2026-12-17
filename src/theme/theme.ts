import { createTheme, ThemeOptions, type PaletteMode } from '@mui/material/styles'
import type {} from '@mui/x-date-pickers/themeAugmentation'
import type {} from '@/types/theme/palette'
import { lightPalette } from '@/theme/lightTheme'
import { darkPalette } from '@/theme/darkTheme'

export const createAppTheme = (mode: PaletteMode = 'light') => {
  const palette = mode === 'dark' ? darkPalette : lightPalette
  const { layout, surface } = palette
  const selectionBackground = mode === 'dark' ? '#58AAF8' : '#1976D2'
  const selectionText = mode === 'dark' ? '#071525' : '#FFFFFF'
  const fontFamily = [
    'Inter',
    'system-ui',
    '-apple-system',
    'BlinkMacSystemFont',
    '"Segoe UI"',
    'Roboto',
    'sans-serif',
  ].join(',')

  const themeOptions: ThemeOptions = {
    palette,
    typography: {
      fontFamily,
      h5: {
        fontWeight: 600,
        color: palette.text?.primary,
      },
      h6: {
        fontWeight: 600,
        color: palette.text?.primary,
      },
      subtitle1: {
        fontWeight: 500,
      },
      body2: {
        fontSize: '0.875rem',
        lineHeight: 1.55,
      },
      caption: {
        fontSize: '0.8125rem',
        lineHeight: 1.5,
      },
      button: {
        textTransform: 'none',
        fontWeight: 600,
      },
    },
    shape: {
      borderRadius: 8,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: palette.background?.default,
            color: palette.text?.primary,
            fontFamily,
          },
          '::selection': {
            backgroundColor: selectionBackground,
            color: selectionText,
          },
          '*': {
            scrollbarColor: `${palette.divider} ${palette.background?.default}`,
          },
          '*::-webkit-scrollbar': {
            width: 10,
            height: 10,
          },
          '*::-webkit-scrollbar-thumb': {
            backgroundColor: palette.divider,
            border: `2px solid ${palette.background?.default}`,
            borderRadius: 8,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 8,
            boxShadow: 'none',
            '&:hover': {
              boxShadow: 'none',
            },
            '&.Mui-focusVisible': {
              outline: `2px solid ${theme.palette.primary.main}`,
              outlineOffset: 2,
            },
          }),
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: ({ theme }) => ({
            '&.Mui-focusVisible': {
              outline: `2px solid ${theme.palette.primary.main}`,
              outlineOffset: 2,
            },
          }),
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: palette.background?.paper,
            color: palette.text?.primary,
          },
          outlined: {
            borderColor: palette.divider,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            borderRadius: 12,
            backgroundColor: palette.background?.paper,
            color: palette.text?.primary,
            boxShadow:
              palette.mode === 'dark'
                ? '0 2px 6px 0 rgba(0, 0, 0, 0.22), 0 1px 2px -1px rgba(0, 0, 0, 0.16)'
                : '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.03)',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            background: layout?.headerGradient || layout?.header || '#1976D2',
            color: layout?.headerText || '#ffffff',
            borderBottom: 'none',
            boxShadow: 'none',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundColor: layout?.sidebar || palette.background?.paper,
            color: layout?.sidebarText || palette.text?.secondary,
            borderRight: `1px solid ${palette.divider}`,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
            backgroundColor:
              palette.mode === 'dark' ? surface?.raised : palette.background?.paper,
            color: palette.text?.primary,
            ...(palette.mode === 'dark' && {
              border: `1px solid ${palette.divider}`,
              boxShadow: '0 12px 32px -4px rgba(0, 0, 0, 0.45)',
            }),
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
            backgroundColor:
              palette.mode === 'dark' ? surface?.raised : palette.background?.paper,
            color: palette.text?.primary,
            ...(palette.mode === 'dark' && {
              border: `1px solid ${palette.divider}`,
              boxShadow: '0 8px 24px -4px rgba(0, 0, 0, 0.4)',
            }),
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: palette.mode === 'dark' ? surface?.raised : '#172033',
            color: palette.mode === 'dark' ? palette.text?.primary : '#FFFFFF',
            fontSize: '0.8125rem',
            lineHeight: 1.5,
            ...(palette.mode === 'dark' && {
              border: `1px solid ${palette.divider}`,
            }),
          },
        },
      },
      MuiPopover: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
            backgroundColor:
              palette.mode === 'dark' ? surface?.raised : palette.background?.paper,
          },
        },
      },
      MuiAutocomplete: {
        styleOverrides: {
          paper: {
            backgroundColor:
              palette.mode === 'dark' ? surface?.raised : palette.background?.paper,
            ...(palette.mode === 'dark' && { border: `1px solid ${palette.divider}` }),
          },
          option: {
            fontSize: '0.875rem',
            lineHeight: 1.5,
          },
        },
      },
      MuiFormHelperText: {
        styleOverrides: {
          root: {
            fontSize: '0.8125rem',
            lineHeight: 1.5,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            fontSize: '0.875rem',
            fontWeight: 500,
            '&.Mui-selected': { fontWeight: 600 },
          },
        },
      },
      MuiListItemIcon: {
        styleOverrides: {
          root: {
            color: 'inherit',
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontFamily,
            fontSize: '1rem',
            lineHeight: '1.4375em',
            ...(palette.mode === 'dark' && {
              backgroundColor: surface?.input,
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: surface?.borderStrong,
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: palette.text?.secondary,
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: palette.action?.focus,
              },
            }),
            '&:not(.MuiInputBase-multiline)': {
              height: '50px',
            },
          },
          input: {
            fontFamily,
            fontSize: '1rem',
            lineHeight: '1.4375em',
            '&::placeholder': {
              color: palette.text?.secondary,
              opacity: 1,
            },
            '&:not(textarea)': {
              padding: '13px 14px',
              boxSizing: 'border-box',
            },
            '&.MuiInputBase-inputSizeSmall:not(textarea)': {
              padding: '14px 14px',
              boxSizing: 'border-box',
            },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          outlined: {
            fontFamily,
            fontSize: '1rem',
            '&:not(.MuiInputLabel-shrink)': {
              transform: 'translate(14px, 13px) scale(1)',
            },
            '&.MuiInputLabel-sizeSmall:not(.MuiInputLabel-shrink)': {
              transform: 'translate(14px, 15px) scale(1)',
            },
            '&.MuiInputLabel-shrink': {
              transform: 'translate(14px, -9px) scale(0.75)',
            },
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 8,
              fontFamily,
              fontSize: '1rem',
              lineHeight: '1.4375em',
            },
            '& .MuiOutlinedInput-root:not(.MuiInputBase-multiline)': {
              height: '50px',
            },
            '& .MuiOutlinedInput-input:not(textarea)': {
              fontFamily,
              fontSize: '1rem',
              lineHeight: '1.4375em',
              padding: '13px 14px',
              boxSizing: 'border-box',
            },
            '& .MuiOutlinedInput-inputSizeSmall:not(textarea)': {
              fontFamily,
              fontSize: '1rem',
              lineHeight: '1.4375em',
              padding: '14px 14px',
              boxSizing: 'border-box',
            },
            '& .MuiInputLabel-outlined:not(.MuiInputLabel-shrink)': {
              transform: 'translate(14px, 13px) scale(1)',
              fontFamily,
              fontSize: '1rem',
            },
            '& .MuiInputLabel-sizeSmall:not(.MuiInputLabel-shrink)': {
              transform: 'translate(14px, 15px) scale(1)',
              fontFamily,
              fontSize: '1rem',
            },
            '& .MuiInputLabel-outlined.MuiInputLabel-shrink': {
              transform: 'translate(14px, -9px) scale(0.75)',
              fontFamily,
              fontSize: '1rem',
            },
          },
        },
      },
      MuiPickersOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            boxSizing: 'border-box',
            fontFamily,
            fontSize: '1rem',
            lineHeight: '1.4375em',
            ...(palette.mode === 'dark' && {
              backgroundColor: surface?.input,
              '& .MuiPickersOutlinedInput-notchedOutline': {
                borderColor: surface?.borderStrong,
              },
              '&:hover .MuiPickersOutlinedInput-notchedOutline': {
                borderColor: palette.text?.secondary,
              },
              '&.Mui-focused .MuiPickersOutlinedInput-notchedOutline': {
                borderColor: palette.action?.focus,
              },
            }),
            '&:not(.MuiPickersInputBase-multiline)': {
              height: '50px',
            },
          },
          notchedOutline: {
            borderRadius: 8,
          },
          sectionsContainer: {
            fontFamily,
            fontSize: '1rem',
            lineHeight: '1.4375em',
            boxSizing: 'border-box',
          },
        },
      },
      MuiPickersInputBase: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontFamily,
            fontSize: '1rem',
            lineHeight: '1.4375em',
          },
          sectionsContainer: {
            fontFamily,
            fontSize: '1rem',
            lineHeight: '1.4375em',
          },
          sectionContent: {
            fontFamily,
            fontSize: '1rem',
            lineHeight: '1.4375em',
            letterSpacing: 'inherit',
          },
        },
      },
      MuiPickersSectionList: {
        styleOverrides: {
          root: {
            fontFamily,
            fontSize: '1rem',
            lineHeight: '1.4375em',
          },
          section: {
            fontFamily,
            fontSize: '1rem',
            lineHeight: '1.4375em',
          },
          sectionContent: {
            fontFamily,
            fontSize: '1rem',
            lineHeight: '1.4375em',
            letterSpacing: 'inherit',
          },
        },
      },
      MuiPickersTextField: {
        styleOverrides: {
          root: {
            '& .MuiPickersOutlinedInput-root': {
              borderRadius: 8,
              boxSizing: 'border-box',
              fontFamily,
              fontSize: '1rem',
              lineHeight: '1.4375em',
              '&:not(.MuiPickersInputBase-multiline)': {
                height: '50px',
              },
            },
            '& .MuiPickersOutlinedInput-notchedOutline': {
              borderRadius: 8,
            },
            '& .MuiPickersInputBase-sectionsContainer': {
              fontFamily,
              fontSize: '1rem',
              lineHeight: '1.4375em',
            },
            '& .MuiPickersSectionList-section': {
              fontFamily,
              fontSize: '1rem',
              lineHeight: '1.4375em',
            },
            '& .MuiPickersSectionList-sectionContent': {
              fontFamily,
              fontSize: '1rem',
              lineHeight: '1.4375em',
            },
            '& .MuiPickersInputBase-sectionSeparator': {
              fontFamily,
              fontSize: '1rem',
              lineHeight: '1.4375em',
            },
            '& .MuiInputLabel-outlined:not(.MuiInputLabel-shrink)': {
              transform: 'translate(14px, 13px) scale(1)',
              fontFamily,
              fontSize: '1rem',
            },
            '& .MuiInputLabel-sizeSmall:not(.MuiInputLabel-shrink)': {
              transform: 'translate(14px, 15px) scale(1)',
              fontFamily,
              fontSize: '1rem',
            },
            '& .MuiInputLabel-outlined.MuiInputLabel-shrink': {
              transform: 'translate(14px, -9px) scale(0.75)',
              fontFamily,
              fontSize: '1rem',
            },
            '& .MuiInputAdornment-root': {
              maxHeight: 'none',
              alignItems: 'center',
              marginRight: -4,
            },
            '& .MuiInputAdornment-root .MuiIconButton-root': {
              padding: 8,
              color: palette.text?.secondary || '#64748B',
            },
          },
        },
      },
    },
  }

  return createTheme(themeOptions)
}

export const appTheme = createAppTheme()
