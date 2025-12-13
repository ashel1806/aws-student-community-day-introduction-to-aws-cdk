import { Stack, StackProps } from "aws-cdk-lib";
import { HttpMethod } from "aws-cdk-lib/aws-apigatewayv2";
import { Construct } from "constructs";
import { getConfig } from "./config";
import { LambdaApigwDynamoDb } from "./resources/lambda-apigw-dynamodb";

export class AwsStudentCommunityDayIntroductionToAwsCdkStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    const config = getConfig();

    const myCustomConstruct = new LambdaApigwDynamoDb(
      this,
      "MyCustomConstruct",
      {
        apiName: "my-api",
        lambdaEntry: "src/lambdas/create-task.ts",
        lambdaName: "create-task-lambda-function",
        method: HttpMethod.POST,
        path: "/task",
        tableName: "task-table",
      }
    );

    this.exportValue(myCustomConstruct.api.apiEndpoint, {
      name: `my-api-endpoint-${config.STAGE}`,
      description: "The endpoint of the API",
    });
  }
}
