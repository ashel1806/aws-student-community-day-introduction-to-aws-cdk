import { Stack, StackProps } from "aws-cdk-lib";
import { HttpApi } from "aws-cdk-lib/aws-apigatewayv2";
import { Construct } from "constructs";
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

    this.exportValue(api.apiEndpoint, {
      name: `my-api-endpoint-${config.STAGE}`,
      description: "The endpoint of the API",
    });
  }
}
