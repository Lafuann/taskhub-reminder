#!/usr/bin/env node

const axios = require("axios");
const chalk = require("chalk");

// ====== CONFIG ======
const API_URL = "http://localhost:8000/api/tasks";
const token = process.argv[2];

// ====== VALIDASI TOKEN ======
if (!token) {
  console.log(chalk.red("❌ Token tidak ditemukan"));
  console.log("Usage: node reminder.js <token>");
  process.exit(1);
}

// ====== HELPER ======
function isTomorrow(dateString) {
  const taskDate = new Date(dateString);
  const tomorrow = new Date();

  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  taskDate.setHours(0, 0, 0, 0);

  return taskDate.getTime() === tomorrow.getTime();
}

// ====== MAIN ======
async function run() {
  try {
    const response = await axios.get(API_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    const tasks = response.data.data;

    const tomorrowTasks = tasks.filter(
      (task) => isTomorrow(task.deadline_date) && task.is_completed === 0
    );

    if (!tomorrowTasks.length) {
      console.log(chalk.green("✅ Tidak ada task dengan deadline besok"));
      return;
    }

    console.log(chalk.yellow("\n🔔 Task Deadline Besok:\n"));

    tomorrowTasks.forEach((task) => {
      if (task.needs_attention) {
        console.log(
          chalk.red.bold(
            `⚠ PERHATIAN: ${task.title} - Deadline Besok`
          )
        );
      } else {
        console.log(
          `• ${task.title} - Deadline Besok`
        );
      }
    });
  } catch (error) {
    console.log(chalk.red("❌ Gagal mengambil task"));
    console.error(error.response?.data || error.message);
  }
}

run();
