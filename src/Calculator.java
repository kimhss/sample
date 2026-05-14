import java.util.Scanner;

/**
 * Simple console calculator that supports addition, subtraction,
 * multiplication, and division.
 */
public class Calculator {
    public static double add(double left, double right) {
        return left + right;
    }

    public static double subtract(double left, double right) {
        return left - right;
    }

    public static double multiply(double left, double right) {
        return left * right;
    }

    public static double divide(double left, double right) {
        if (right == 0) {
            throw new IllegalArgumentException("Cannot divide by zero.");
        }
        return left / right;
    }

    public static double calculate(double left, String operator, double right) {
        return switch (operator) {
            case "+" -> add(left, right);
            case "-" -> subtract(left, right);
            case "*" -> multiply(left, right);
            case "/" -> divide(left, right);
            default -> throw new IllegalArgumentException("Unsupported operator: " + operator);
        };
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        System.out.println("Java Calculator");
        System.out.println("Enter calculations in this format: number operator number");
        System.out.println("Supported operators: +, -, *, /");
        System.out.println("Type 'q' or 'quit' to exit.");

        while (true) {
            System.out.print("> ");
            String input = scanner.nextLine().trim();

            if (input.equalsIgnoreCase("q") || input.equalsIgnoreCase("quit")) {
                System.out.println("Goodbye!");
                break;
            }

            if (input.isEmpty()) {
                continue;
            }

            String[] tokens = input.split("\\s+");
            if (tokens.length != 3) {
                System.out.println("Invalid input. Example: 10 + 5");
                continue;
            }

            try {
                double left = Double.parseDouble(tokens[0]);
                String operator = tokens[1];
                double right = Double.parseDouble(tokens[2]);
                double result = calculate(left, operator, right);
                System.out.println("Result: " + formatResult(result));
            } catch (NumberFormatException e) {
                System.out.println("Invalid number. Please enter numeric values.");
            } catch (IllegalArgumentException e) {
                System.out.println("Error: " + e.getMessage());
            }
        }
    }

    private static String formatResult(double value) {
        if (value == Math.rint(value)) {
            return String.valueOf((long) value);
        }
        return String.valueOf(value);
    }
}
