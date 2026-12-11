declare module "swagger-ui-react" {
  import type { ComponentType } from "react";

  const SwaggerUI: ComponentType<{
    url: string;
    deepLinking?: boolean;
    displayRequestDuration?: boolean;
  }>;

  export default SwaggerUI;
}
