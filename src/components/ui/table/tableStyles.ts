import type { SxProps, Theme } from '@mui/material';

/**
 * Shared MUI DataGrid sx configuration for all admin table pages.
 *
 * Usage:
 *   import { tableSx } from '@/components/ui/table/tableStyles';
 *   <DataGrid ... sx={tableSx} />
 */
export const tableSx: SxProps<Theme> = {
  border: 'none',

  // ── Column headers ──────────────────────────────────────────────────────────
  '& .MuiDataGrid-columnHeaders': {
    bgcolor: (theme) => theme.palette.background.default,
    borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
  },
  '& .MuiDataGrid-columnHeader': {
    bgcolor: (theme) => theme.palette.background.default,
    px: '16px',
    '@media (max-width: 600px)': {
      px: '10px',
    },
    '&:focus': { outline: 'none' },
    '&:focus-visible': {
      outline: (theme) => `2px solid ${theme.palette.primary.main}`,
      outlineOffset: '-2px',
    },
  },
  '& .MuiDataGrid-columnHeaderTitle': {
    fontWeight: 600,
    color: (theme) => theme.palette.text.secondary,
    fontSize: '12px',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  },
  '& .MuiDataGrid-columnSeparator': { display: 'none' },

  // ── Column header sorting ──────────────────────────────────────────────────
  '& .MuiDataGrid-iconButtonContainer': {
    visibility: 'hidden',
    width: 0,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Show sort icon container when column is sorted OR when sortable header is hovered
  '& .MuiDataGrid-columnHeader--sorted .MuiDataGrid-iconButtonContainer, & .MuiDataGrid-columnHeader--sortable:hover .MuiDataGrid-iconButtonContainer': {
    visibility: 'visible',
    width: 'auto',
  },

  // Base sort button styling
  '& .MuiDataGrid-sortButton': {
    opacity: 1,
    padding: 0,
    minWidth: 'auto',
    width: '16px',
    height: '24px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: (theme) => theme.palette.text.secondary,
    '&:hover': {
      bgcolor: 'transparent',
    },
  },

  // 1. UNSORTED state: hide single default sort icon when column is not sorted
  '& .MuiDataGrid-columnHeader:not(.MuiDataGrid-columnHeader--sorted) .MuiDataGrid-sortIcon': {
    display: 'none !important',
  },

  // 2. UNSORTED + HOVER state: show vector icon with two opposite arrows matching reference image
  '& .MuiDataGrid-columnHeader:not(.MuiDataGrid-columnHeader--sorted):hover .MuiDataGrid-sortButton': {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    '&::before': {
      display: 'none',
    },
    '&::after': {
      content: '""',
      display: 'block',
      width: '14px',
      height: '14px',
      backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23475569' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><path d='M7 20V4'/><path d='M3 8l4-4 4 4'/><path d='M17 4v16'/><path d='M13 16l4 4 4-4'/></svg>")`,
      backgroundSize: 'contain',
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'center',
    },
  },

  // 3 & 4. SORTED state (ASC or DESC): show single native sort arrow, hide pseudo elements
  '& .MuiDataGrid-columnHeader--sorted .MuiDataGrid-sortIcon': {
    display: 'block !important',
    fontSize: '16px',
    color: (theme) => theme.palette.text.secondary,
  },
  '& .MuiDataGrid-columnHeader--sorted .MuiDataGrid-sortButton::before, & .MuiDataGrid-columnHeader--sorted .MuiDataGrid-sortButton::after': {
    content: 'none',
  },

  // ── Rows & cells ────────────────────────────────────────────────────────────
  '& .MuiDataGrid-row': {
    bgcolor: (theme) => theme.palette.background.paper,
    transition: 'background-color 0.12s ease',
    '&:hover': { bgcolor: (theme) => theme.palette.action.hover },
    '&:last-of-type .MuiDataGrid-cell': { borderBottom: 'none' },
  },
  '& .MuiDataGrid-cell': {
    borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
    px: '16px',
    py: 0,
    display: 'flex',
    alignItems: 'center',
    '@media (max-width: 600px)': {
      px: '10px',
    },
    '&:focus': { outline: 'none' },
    '&:focus-visible': {
      outline: (theme) => `2px solid ${theme.palette.primary.main}`,
      outlineOffset: '-2px',
    },
  },

  // ── Virtual scroller ────────────────────────────────────────────────────────
  '& .MuiDataGrid-virtualScroller': {
    overflowX: 'auto',
    WebkitOverflowScrolling: 'touch',
  },

  // ── Footer / pagination ─────────────────────────────────────────────────────
  '& .MuiDataGrid-footerContainer': {
    borderTop: (theme) => `1px solid ${theme.palette.divider}`,
    bgcolor: (theme) => theme.palette.background.paper,
    minHeight: '48px',
    height: '48px',
    px: '8px',
    '@media (max-width: 600px)': {
      px: '4px',
    },
  },
  '& .MuiTablePagination-root': {
    color: (theme) => theme.palette.text.secondary,
  },
  '& .MuiTablePagination-toolbar': {
    minHeight: '48px',
    paddingLeft: '8px',
    paddingRight: '4px',
    '@media (max-width: 600px)': {
      paddingLeft: '4px',
      paddingRight: '2px',
    },
  },
  '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
    fontSize: '13px',
    color: (theme) => theme.palette.text.secondary,
    fontWeight: 500,
    margin: 0,
  },
  '@media (max-width: 500px)': {
    '& .MuiTablePagination-selectLabel': {
      display: 'none',
    },
    '& .MuiTablePagination-input': {
      display: 'none',
    },
  },
  '& .MuiTablePagination-select': {
    fontSize: '13px',
    color: (theme) => theme.palette.text.primary,
    fontWeight: 500,
    paddingTop: 0,
    paddingBottom: 0,
  },
  '& .MuiTablePagination-actions': {
    marginLeft: '8px',
    '@media (max-width: 600px)': {
      marginLeft: '4px',
    },
  },
  '& .MuiTablePagination-actions .MuiIconButton-root': {
    color: (theme) => theme.palette.text.secondary,
    borderRadius: '6px',
    padding: '4px',
    '@media (max-width: 600px)': {
      width: '36px',
      height: '36px',
      padding: '6px',
    },
    '&:hover': { bgcolor: (theme) => theme.palette.action.hover },
    '&.Mui-disabled': { color: (theme) => theme.palette.text.disabled },
  },

  // ── Overlay (No rows / Loading) ─────────────────────────────────────────────
  '& .MuiDataGrid-overlayWrapper': {
    minHeight: '180px',
  },
  '& .MuiDataGrid-overlay': {
    bgcolor: (theme) => theme.palette.background.paper,
  },
};
