import { Duration, RemovalPolicy } from "aws-cdk-lib";
import { HttpApi, HttpMethod } from "aws-cdk-lib/aws-apigatewayv2";
import { AttributeType, Table } from "aws-cdk-lib/aws-dynamodb";
import { Architecture, Runtime } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { Construct } from "constructs";
import { getConfig } from "../config";
import { HttpLambdaIntegration } from "aws-cdk-lib/aws-apigatewayv2-integrations";

type LambdaApigwDynamoDbProps = {
  lambdaName: string;
  lambdaEntry: string;
  tableName: string;
  apiName: string;
  path: string;
  method: HttpMethod;
};

export class LambdaApigwDynamoDb extends Construct {
  public api: HttpApi;
  public table: Table;
  public lambda: NodejsFunction;

  constructor(scope: Construct, id: string, props: LambdaApigwDynamoDbProps) {
    super(scope, id);

    const { lambdaName, lambdaEntry, tableName, path, method, apiName } = props;

    const config = getConfig();

    const table = new Table(this, tableName, {
      tableName: `${tableName}-${config.STAGE}`,
      partitionKey: {
        name: "id",
        type: AttributeType.STRING,
      },
      removalPolicy: RemovalPolicy.DESTROY, // TODO: Change to RemovalPolicy.RETAIN in production,
    });

    const api = new HttpApi(this, apiName, {
      apiName: `${apiName}-${config.STAGE}`,
      description: `API for ${tableName}`,
      createDefaultStage: true,
    });

    const lambdaFunction = new NodejsFunction(this, lambdaName, {
      functionName: `${lambdaName}-${config.STAGE}`,
      entry: lambdaEntry,
      handler: "handler",
      memorySize: 512,
      architecture: Architecture.ARM_64,
      timeout: Duration.seconds(30),
      runtime: Runtime.NODEJS_20_X,
      environment: {
        TABLE_NAME: table.tableName,
      },
      bundling: {
        externalModules: ["aws-sdk"],
      },
    });

    table.grantWriteData(lambdaFunction);

    api.addRoutes({
      path: path,
      methods: [method],
      integration: new HttpLambdaIntegration(lambdaName, lambdaFunction),
    });

    this.table = table;
    this.api = api;
    this.lambda = lambdaFunction;
  }
}
