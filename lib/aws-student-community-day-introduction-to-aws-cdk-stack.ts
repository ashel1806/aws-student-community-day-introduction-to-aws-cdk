import { Duration, RemovalPolicy, Stack, StackProps } from "aws-cdk-lib";
import { HttpApi, HttpMethod } from "aws-cdk-lib/aws-apigatewayv2";
import { Construct } from "constructs";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { Architecture, Runtime } from "aws-cdk-lib/aws-lambda";
import { HttpLambdaIntegration } from "aws-cdk-lib/aws-apigatewayv2-integrations";
import { AttributeType, Table } from "aws-cdk-lib/aws-dynamodb";
import { getConfig } from "./config";

export class AwsStudentCommunityDayIntroductionToAwsCdkStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    const config = getConfig();

    const api = new HttpApi(this, "MyApi", {
      apiName: `my-api-${config.STAGE}`,
      description: "My API",
      createDefaultStage: true,
    });

    const tasksTable = new Table(this, "TasksTable", {
      tableName: `tasks-table-${config.STAGE}`,
      partitionKey: {
        name: "id",
        type: AttributeType.STRING,
      },
      removalPolicy: RemovalPolicy.DESTROY, // TODO: Change to RemovalPolicy.RETAIN in production,
    });

    const createTaskLambdaFunction = new NodejsFunction(
      this,
      "CreateTaskLambdaFunction",
      {
        functionName: `create-task-lambda-function-${config.STAGE}`,
        entry: "src/lambdas/create-task.ts",
        handler: "handler",
        memorySize: 512,
        architecture: Architecture.ARM_64,
        runtime: Runtime.NODEJS_20_X,
        timeout: Duration.seconds(30),
        environment: {
          TASKS_TABLE_NAME: tasksTable.tableName,
        },
      }
    );

    tasksTable.grantWriteData(createTaskLambdaFunction);

    api.addRoutes({
      path: "/task",
      methods: [HttpMethod.POST],
      integration: new HttpLambdaIntegration(
        "CreateTaskLambdaFunctionIntegration",
        createTaskLambdaFunction
      ),
    });

    this.exportValue(api.apiEndpoint, {
      name: `my-api-endpoint-${config.STAGE}`,
      description: "The endpoint of the API",
    });
  }
}
