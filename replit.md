# Adventist Church Quarterly Report Generator

## Overview
This is a React/TypeScript application that helps generate professional quarterly reports for various Adventist Church departments. Users can select templates, fill in details, and download reports as PDFs. The application also supports PowerPoint generation using Google's Gemini AI.

## Recent Changes (September 29, 2025)
- **Project Import**: Successfully imported GitHub project to Replit environment
- **Security Fix**: Removed unsafe client-side exposure of GEMINI_API_KEY from Vite config
- **Configuration**: Updated Vite config to use port 5000, host 0.0.0.0, and allowedHosts: true for Replit proxy
- **Dependencies**: Installed all required npm packages including React 19, Vite, TypeScript, and Google Gemini AI
- **Deployment**: Configured autoscale deployment with proper host binding (0.0.0.0:5000) for preview
- **Environment**: Set up development workflow with working frontend accessible through Replit preview
- **TypeScript**: Fixed import issues and module resolution in vite.config.ts
- **🎨 Modern Theme System**: Added 12 sophisticated 2025 design palettes with geometric elements
- **AI Integration**: Enhanced Gemini AI for advanced design generation with proper error handling
- **Visual Effects**: Implemented modern geometric shapes, accent elements, and sophisticated layouts
- **UI Enhancement**: Added theme type selector and advanced AI toggle for premium design features

## Project Architecture
- **Frontend**: React 19 with TypeScript
- **Build Tool**: Vite 6.x with React plugin
- **Styling**: Tailwind CSS (loaded via CDN)
- **PDF Generation**: jsPDF and html2canvas libraries
- **PPT Generation**: PptxGenJS with Google Gemini AI integration
- **Storage**: LocalStorage for templates and saved reports
- **Fonts**: Google Fonts (Merriweather for headings, Roboto for body)

## Key Features
- Template-based report generation
- Custom template creation and management
- PDF export functionality
- PowerPoint generation with traditional and modern themes
- **🚀 Modern 2025 Design System**: 12 cutting-edge color palettes with advanced visual effects
- **AI-Enhanced Graphics**: Gemini AI integration for sophisticated design elements
- Photo upload and gallery features
- Progress saving and report management
- Signature capture capabilities

## Development
- **Port**: 5000 (configured for Replit environment)
- **Host**: 0.0.0.0 with allowedHosts enabled
- **Environment Variables**: GEMINI_API_KEY for AI features (optional for basic functionality)

## User Preferences
- N/A (first setup)

## API Integrations
- **Google Gemini AI**: Used for PowerPoint generation features
  - Requires GEMINI_API_KEY environment variable
  - Optional - basic report generation works without it