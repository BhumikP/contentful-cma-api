# Contentful API Entry Creator

This project provides a Node.js script to create entries in Contentful from CSV data.

## Setup

1.  **Clone the repository:**

    ```bash
    git clone <repository_url>
    cd contentful-api
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Configure Environment Variables:**

    Create a `.env` file in the root directory of the project and add the following variables:

    ```
    SPACE_ID=your_contentful_space_id
    MANAGEMENT_TOKEN=your_contentful_management_token
    ```

    *   `SPACE_ID`: Your Contentful Space ID.
    *   `MANAGEMENT_TOKEN`: Your Contentful Management Token. You can generate one in Contentful under Settings -> API keys -> Content Management Tokens.

## Usage

To create entries, run the `createEntries.js` script:

```bash
node createEntries.js
```

The script reads data from `products.csv` (or other specified CSV files) and creates entries in your Contentful space based on the content model defined within the script.

## Project Structure

*   `createEntries.js`: The main script for creating Contentful entries.
*   `products.csv`: Example CSV file containing product data.
*   `env.example`: An example file for environment variables.
*   `.gitignore`: Specifies intentionally untracked files to ignore.

## `createEntries.js` Explained

This script automates the creation of entries in Contentful from CSV data. Here's how it works:

### 1. Configuration and Setup

-   **Module Imports:** Uses `contentful-management` for Contentful API interaction, `fs` for file system operations, `csv-parser` for CSV parsing, and `dotenv` for environment variable loading.
-   **Constants:** `SPACE_ID`, `ENVIRONMENT_ID`, `CMA_ACCESS_TOKEN` are loaded from `.env`. `CONTENT_TYPE_ID` is hardcoded to "products", meaning the script targets a Contentful content model with this ID. `CSV_FILE_PATH` specifies the input CSV.

### 2. `createContentfulEntriesFromCsv` Function

-   **Contentful Client Initialization:** Establishes a connection to your Contentful space, environment, and the "products" content type using the provided API credentials.
-   **CSV Reading and Parsing:** Reads the specified CSV file, parses each row using `csv-parser` (detecting columns automatically), and stores the data in an array.
-   **Entry Creation Loop:** Iterates through each row of the parsed CSV data:
    -   **Field Mapping and Transformation:** Each CSV column header is mapped to a Contentful field ID. The script includes specific handling for various Contentful field types:
        -   `description` (RichText): Converts plain text from CSV to Contentful's required Rich Text JSON format.
        -   `price` (Integer): Parses the CSV value as an integer.
        -   `images` (Array of Asset Links): Expects comma-separated Contentful Asset IDs in the CSV, converting them into Contentful `Link` objects.
        -   `category` (Entry Link): Expects a single Contentful Entry ID, converting it into a Contentful `Link` object.
        -   **General Fields:** Other fields are directly used with the `"en-US"` locale.
    -   **Contentful Entry Creation:** Calls the Contentful Management API to create a new entry of the "products" content type with the prepared fields.
    -   **Error Handling:** Includes robust error handling for both individual entry creation failures and initial setup issues.

### How Products Are Added

1.  **CSV as Source:** Product data originates from the CSV file, where each row corresponds to a single Contentful entry.
2.  **Column to Field Mapping:** CSV column headers are expected to match Contentful field IDs.
3.  **Data Transformation:** Values are transformed from CSV format to Contentful's specific JSON structures for various field types (e.g., Rich Text, Asset Links).
4.  **Entry Creation via API:** The script leverages the Contentful Management API to programmatically create and populate new entries in your Contentful space based on the processed CSV data.