'use client';
import { createTheme } from '@mui/material/styles';

export default createTheme({
    components: {
        MuiStack: {
            defaultProps: {
                useFlexGap: true
            }
        }
    },
    typography: {
        fontFamily: 'var(--font-roboto)',
    },
    palette: {
        mode: 'dark',
        primary: {
            main: '#1976d2',
            contrastText: '#fff',
        },
        secondary: {
            main: '#f50057',
            contrastText: '#fff',
        },
        success: {
            main: '#4caf50',
            contrastText: '#fff',
        },
        error: {
            main: '#f44336',
            contrastText: '#fff',
        },
        warning: {
            main: '#ff9800',
            contrastText: '#fff',
        }
    },
    shape: {
        borderRadius: 8,
    },
    cssVariables: true
});