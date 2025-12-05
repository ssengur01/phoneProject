# MTYS Frontend - Mobil Ticaret Yönetim Sistemi

Frontend application for the Mobile Commerce Management System (MTYS), built with React and Vite.

## Tech Stack

- **Framework**: React 19
- **Build Tool**: Vite 7
- **State Management**: Redux Toolkit
- **Routing**: React Router DOM v7
- **HTTP Client**: Axios
- **UI Library**: Material-UI (MUI) v7
- **Styling**: Emotion (CSS-in-JS)

## Project Structure

```
src/
├── components/       # Reusable components
│   └── common/      # Common layout components
├── pages/           # Page components
├── services/        # API service layer
├── store/           # Redux store and slices
├── assets/          # Static assets
└── App.jsx          # Main application component
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
npm install
```

### Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build

Build for production:

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## API Configuration

The Vite development server is configured to proxy API requests to the backend:

- API requests to `/api/*` are proxied to `http://localhost:5000`
- This is configured in `vite.config.js`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Dependencies

### Core Dependencies
- `react` & `react-dom` - React framework
- `react-router-dom` - Client-side routing
- `@reduxjs/toolkit` & `react-redux` - State management
- `axios` - HTTP client
- `@mui/material` - UI component library
- `@mui/icons-material` - Material icons
- `@emotion/react` & `@emotion/styled` - CSS-in-JS styling

### Dev Dependencies
- `vite` - Build tool and dev server
- `@vitejs/plugin-react` - React plugin for Vite
- `eslint` - Code linting
