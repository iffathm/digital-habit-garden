
#include "crow.h"

#include <vector>
#include <string>

struct Habit
{
    int id;
    std::string name;
    bool completed;
};

int main()
{
    crow::SimpleApp app;

    std::vector<Habit> habits = {
        {1, "Wake up early", false},
        {2, "Drink enough water", false},
        {3, "Read a book", false},
        {4, "Exercise for 20 minutes", false},
        {5, "Practice programming", false}
    };

    // Welcome route
    CROW_ROUTE(app, "/")
    ([]()
    {
        return "Welcome to Digital Habit Garden!";
    });

    // GET API: Display all habits
    CROW_ROUTE(app, "/api/habits")
    ([&habits]()
    {
        crow::json::wvalue result;

        for (int i = 0; i < habits.size(); i++)
        {
            result[i]["id"] = habits[i].id;
            result[i]["name"] = habits[i].name;
            result[i]["completed"] = habits[i].completed;
        }

        crow::response response(result);

        response.add_header("Access-Control-Allow-Origin", "*");

        return response;
    });

    // OPTIONS route: Handle browser preflight requests
    CROW_ROUTE(app, "/api/habits")
    .methods(crow::HTTPMethod::OPTIONS)
    ([]()
    {
        crow::response response(204);

        response.add_header("Access-Control-Allow-Origin", "*");
        response.add_header("Access-Control-Allow-Methods", "GET, OPTIONS");
        response.add_header("Access-Control-Allow-Headers", "Content-Type");

        return response;
    });

    // Start server
    app.port(18080)
       .multithreaded()
       .run();

    return 0;
}

