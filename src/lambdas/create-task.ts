import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall } from "@aws-sdk/util-dynamodb";
import { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from "aws-lambda";
import { randomUUID } from "node:crypto";

const dynamoDbClient = new DynamoDBClient();

export const main = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> => {
  try {
    const body = JSON.parse(event.body || "{}");

    const task = {
      id: randomUUID(),
      name: body.name,
      description: body.description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const putItemCommand = new PutItemCommand({
      TableName: process.env.TASKS_TABLE_NAME,
      Item: marshall(task),
    });

    await dynamoDbClient.send(putItemCommand);

    return {
      statusCode: 201,
      body: JSON.stringify({
        message: `Task with id ${task.id} created successfully`,
        success: true,
      }),
    };
  } catch (error) {
    console.error(error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Internal server error",
        success: false,
      }),
    };
  }
};

export const handler = main;
