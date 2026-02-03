
# Xivam AI

Welcome to **Xivam AI** – a fully self-contained, professional-grade application builder designed and developed by Shivam. This project is independent, open-source, and does not rely on any third-party AI studio or platform. Everything you see here is built from scratch for maximum flexibility and learning.

> **Note:** This project is not complete yet. Xivam AI is still improving and under active development. Features, design, and functionality are being updated regularly. Your feedback and contributions are welcome!

### 🚀 [Live Demo](https://xivam-ai.vercel.app/)

---


## 🚀 Features

- **AI-Powered Assistant**: Get real-time help and suggestions as you build your app, powered by custom AI logic.
- **Modular Component Architecture**: Easily add, remove, or modify UI components for rapid prototyping and scaling.
- **Modern Tech Stack**: Built with React, TypeScript, and Vite for blazing-fast development and production builds.
- **Version History**: Track changes and roll back to previous versions of your app with a visual version stack.
- **Authentication Modal**: Secure your app with built-in authentication flows.
- **Settings Panel**: Customize your app’s behavior and appearance in real time.
- **Preview Mode**: Instantly preview your app as you build, with live updates.

---


## 🛠️ How It Works

1. **Component-Driven Development**: The app is structured around reusable components found in the `components/` directory. Each feature (chat, sidebar, preview, etc.) is a separate, maintainable module.
2. **State Management**: Application state is managed using React hooks and context, ensuring a responsive and interactive user experience.
3. **AI Integration**: The assistant chat leverages a custom AI service (see `services/geminiService.ts`) to provide intelligent suggestions and automate repetitive tasks.
4. **Versioning**: Every change you make is tracked, allowing you to view, compare, and restore previous versions using the Version History Overlay.
5. **Authentication**: The AuthModal component provides a secure, extensible authentication system for user management.
6. **Settings & Customization**: The SettingsPanel lets you tweak app settings, themes, and preferences on the fly.

---


## 📦 Project Structure

- `components/` – Reusable UI components (chat, sidebar, modals, etc.)
- `services/` – Business logic and API integrations
- `views/` – Page-level components and main views
- `constants.ts`, `types.ts` – Shared constants and TypeScript types
- `App.tsx`, `index.tsx` – App entry points

---


## 🚦 Getting Started

**Prerequisites:**
- Node.js (v18 or higher recommended)

**Setup:**
1. Clone this repository:
   ```bash
   git clone <your-repo-url>
   cd Xivam AI
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and go to `http://localhost:5173` (or the port shown in your terminal).

**Build for Production:**
```bash
npm run build
```

**Preview Production Build:**
```bash
npm run preview
```

---


## 🧑‍💻 How to Use

1. **Sign In**: Use the authentication modal to sign in or create an account (if enabled).
2. **Start Building**: Use the sidebar to add new components or features to your app.
3. **Get Help**: Open the Assistant Chat for AI-powered suggestions, code snippets, and troubleshooting.
4. **Customize**: Use the Settings Panel to change themes, preferences, and app behavior.
5. **Preview**: Click the Preview button to see your app live as you make changes.
6. **Version Control**: Use the Version History Overlay to view, compare, or restore previous versions of your app.

---


## 🤝 Contributing

Contributions are welcome! Here’s how you can help:

1. **Fork the repository** and create your branch from `main`.
2. **Add your feature or fix** with clear, well-documented code.
3. **Write tests** if applicable and ensure all existing tests pass.
4. **Open a pull request** with a detailed description of your changes.

**Guidelines:**
- Follow the existing code style and structure.
- Write clear commit messages.
- Document new features or changes in the README if needed.
- Be respectful and constructive in code reviews and discussions.

---

## 📄 License


This project is licensed under the MIT License.

---

> Made with ❤️ by Shivam. 100% independent, open-source, and built for the community.
# Shivam App Builder

Welcome to the **Shivam App Builder** project! This is a modern, professional-grade application builder powered by React, TypeScript, and Vite.

## 🚀 Features
- **AI-powered assistant** for app building
- Modular component architecture
- Fast development with Vite
- TypeScript for type safety
- Clean and maintainable codebase

## 📁 Project Structure
- `components/` – Reusable UI components
- `services/` – API and business logic
- `views/` – Page-level components and views
- `constants.ts`, `types.ts` – Shared constants and TypeScript types
- `App.tsx`, `index.tsx` – App entry points

## 🛠️ Getting Started
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start the development server:**
   ```bash
   npm run dev
   ```
3. **Build for production:**
   ```bash
   npm run build
   ```

## 🤝 Contributing
Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

## 📄 License
This project is licensed under the MIT License.

---

> Made with ❤️ by Shivam
