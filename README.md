# 🎲 Board Game

A [brief, one-sentence description, e.g., turn-based strategy game built in React/TypeScript, featuring dice rolling and property management.].

[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## 🔗 Live Demo / Deployments

- **Play Online:**
Live -- https://georgemachaidze.github.io/board-game/?mock=true
---

## ✨ Project Showcase and Key Features

This project was built to demonstrate proficiency in **Component Architecture**, **State Management**, and **Game Logic implementation** using React and TypeScript.

- **TypeScript-First Logic:** Strong typing used across all core game components (`Board`, `Player`, `Dice`) to ensure **data integrity** and reliable refactoring.
- **Modular Game Flow:** Clean separation of concerns with dedicated components for:
  - **Board/UI (`Board.ts`):** Handles visual rendering and interaction.
  - **Game Management (`Game.tsx`):** Manages the central game loop and overall state.
  - **Roller (`Roller.ts`):** Handles the dice rolling mechanism.
- **Player Interaction:** Implementation of turn-based logic, tracking **player state, scores,** and **win/loss conditions.**
- **Aesthetic Detail:** Includes visual flair like **Fireworks** on game completion and integrated **Sound Effects** to enhance the user experience.
- **Clean Component Design:** All components follow the industry-standard **PascalCase** naming convention for improved readability and maintenance.

## 🛠️ Tech Stack

| Technology     | Purpose                                      |
| :------------- | :------------------------------------------- |
| **React**      | Component-based UI framework.                |
| **TypeScript** | Static typing for robust and scalable logic. |
| **Vite**       | Fast development server and build tool.      |
| **CSS Tool**   | Styled-components                            |

## ⚙️ Local Setup and Installation

Follow these steps to get a local copy of the project up and running on your machine.

### Prerequisites

- **Node.js** (v18+)
- **npm** or **Yarn**

### Installation Steps

1.  **Clone the Repository**

    ```bash
    git clone [https://github.com/](https://github.com/)[Your-Github-Username]/[Your-Repo-Name].git
    cd [Your-Repo-Name]
    ```

2.  **Install Dependencies**

    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Run the Development Server**

    💻 Running the Demo (Mock Mode)

    To ensure the game initializes correctly with pre-set data for demonstration and stability during review, the application requires the ?mock=true query parameter in the URL.

If the game appears to be stuck or waiting for initialization, please ensure you are using the correct URL format:

Example URL:
http://localhost:5173/?mock=true

## 🙋 Author

**[George Machaidze]**

- **GitHub:** https://github.com/GeorgeMachaidze

---
