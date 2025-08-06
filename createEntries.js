const contentful = require('contentful-management');
const fs = require('fs');
const parse = require('csv-parser');
require('dotenv').config(); // Load environment variables from .env

// --- Configuration ---
const SPACE_ID = process.env.SPACE_ID;
const ENVIRONMENT_ID = process.env.ENVIRONMENT_ID;
const CONTENT_TYPE_ID = "products"; // This remains hardcoded as it's part of your content model setup
const CMA_ACCESS_TOKEN = process.env.CMA_ACCESS_TOKEN;
const CSV_FILE_PATH = 'products-quotes.csv'; // Name of your CSV file

async function createContentfulEntriesFromCsv() {
  try {
    const client = contentful.createClient({
      accessToken: CMA_ACCESS_TOKEN,
    });

    const space = await client.getSpace(SPACE_ID);
    const environment = await space.getEnvironment(ENVIRONMENT_ID);
    const contentType = await environment.getContentType(CONTENT_TYPE_ID);

    console.log(
      `Connecting to Contentful Space: ${space.name}, Environment: ${environment.name}, Content Type: ${contentType.name}`
    );

    const records = [];

    // Read and parse the CSV file
    const parser = fs
      .createReadStream(CSV_FILE_PATH)
      .pipe(parse({ columns: true, skip_empty_lines: true }));

    for await (const record of parser) {
      records.push(record);
    }

    if (records.length === 0) {
      console.log("No entries found in the CSV file.");
      return;
    }

    for (const [index, entryData] of records.entries()) {
      try {
        const fields = {};

        for (const key in entryData) {
          if (Object.hasOwnProperty.call(entryData, key)) {
            let value = entryData[key];

            // Handle specific field types based on your Contentful model
            switch (key) {
              case 'description':
                // For RichText, convert the plain text from CSV into a RichText document object
                value = {
                  nodeType: "document",
                  data: {},
                  content: [
                    {
                      nodeType: "paragraph",
                      data: {},
                      content: [
                        {
                          nodeType: "text",
                          marks: [],
                          value: value,
                          data: {},
                        },
                      ],
                    },
                  ],
                };
                break;
              case 'price':
                value = parseInt(value, 10); // Convert to integer
                break;
              case 'images':
                // For Array of Asset Links, expect comma-separated Asset IDs in CSV
                value = value.split(',').map(id => ({
                  sys: {
                    type: 'Link',
                    linkType: 'Asset',
                    id: id.trim()
                  }
                }));
                break;
              case 'category':
                // For Entry Link, expect a single Entry ID in CSV
                value = {
                  sys: {
                    type: 'Link',
                    linkType: 'Entry',
                    id: value.trim()
                  }
                };
                break;
              // Add more cases for other specific types like Date, Location, etc. if needed
            }
            fields[key] = { "en-US": value }; // Adjust locale if different
          }
        }

        const entry = await environment.createEntry(CONTENT_TYPE_ID, {
          fields: fields,
        });
        console.log(
          `Successfully created entry ${index + 1}: ID=${entry.sys.id}, Product Title='${entryData.productTitle}'`
        );

        // Optional: Publish the entry after creation
        // await entry.publish();
        // console.log(`Successfully published entry: ${entry.sys.id}`);
      } catch (e) {
        console.error(
          `Error creating entry ${index + 1} (Product Title: ${entryData.productTitle}):`,
          e.message
        );
      }
    }
  } catch (e) {
    console.error(
      `An error occurred during Contentful connection or initial setup:`, e.message
    );
  }
}

if (require.main === module) {
  createContentfulEntriesFromCsv();
}