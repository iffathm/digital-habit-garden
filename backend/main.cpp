#include <iostream>
#include <vector>
#include <string>
using namespace std;

// Structure to store habit information
struct Habit {
    int id;
    string name;
    bool completed;
};

// Function to display all habits
void displayHabits(const vector<Habit>& habits) {
    cout << "\n===== DIGITAL HABIT GARDEN =====\n";

    for (const Habit& habit : habits) {
        cout << habit.id << ". "
             << habit.name << " - ";

        if (habit.completed) {
            cout << "Completed";
        } else {
            cout << "Pending";
        }

        cout << endl;
    }
}

// Function to mark a habit as completed
void completeHabit(vector<Habit>& habits, int id) {
    for (Habit& habit : habits) {
        if (habit.id == id) {
            habit.completed = true;
            cout << "\nHabit completed successfully!\n";
            return;
        }
    }

    cout << "\nHabit not found!\n";
}

int main() {

    vector<Habit> habits = {
        {1, "Wake up early", false},
        {2, "Drink enough water", false},
        {3, "Read a book", false},
        {4, "Exercise for 20 minutes", false},
        {5, "Practice programming", false}
    };

    int choice;

    do {
        cout << "\n===== HABIT MENU =====\n";
        cout << "1. View habits\n";
        cout << "2. Complete a habit\n";
        cout << "3. Exit\n";
        cout << "Enter your choice: ";

        cin >> choice;

        if (choice == 1) {
            displayHabits(habits);
        }
        else if (choice == 2) {
            int id;
            cout << "Enter habit ID: ";
            cin >> id;

            completeHabit(habits, id);
        }
        else if (choice == 3) {
            cout << "\nKeep growing! Goodbye!\n";
        }
        else {
            cout << "\nInvalid choice!\n";
        }

    } while (choice != 3);

    return 0;
}

