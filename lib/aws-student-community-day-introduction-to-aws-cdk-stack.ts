import { Stack, StackProps } from "aws-cdk-lib";
import { HttpApi } from "aws-cdk-lib/aws-apigatewayv2";
import { Construct } from "constructs";

export class AwsStudentCommunityDayIntroductionToAwsCdkStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    const api = new HttpApi(this, "MyApi", {
      apiName: "my-api",
      description: "My API",
      createDefaultStage: true,
    });
  }
}
