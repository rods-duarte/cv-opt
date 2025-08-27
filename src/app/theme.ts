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
            main: '#9fc724ff',
            contrastText: '#fff',
        },
        secondary: {
            main: '#f50057',
            contrastText: '#fff',
        },
    },
    shape: {
        borderRadius: 8,
    },
    cssVariables: true
});