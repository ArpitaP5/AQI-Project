 # Diagrams — AQI Project

 This folder contains PlantUML sources for the project's sequence and use-case diagrams.

 Files:
 - `sequence_diagram.puml` — Sequence diagram describing inference and model update flows.
 - `use_case_diagram.puml` — Use-case diagram for the AQI Prediction system.
 - `aws_aqi_eks_architecture.puml` — Production AWS architecture (EKS + RDS) referencing the deployment checklist.
 - `aws_architecture_awsicons.puml` — higher-fidelity PlantUML using AWS icons (requires `aws-icons-for-plantuml`).
 - `aws_architecture.drawio` — editable draw.io (diagrams.net) diagram, open directly in the web app or VSCode draw.io extension.

 Rendering options:

 1) Using the PlantUML JAR (Java required):

 ```bash
 # Download plantuml.jar if not present
 wget -q https://github.com/plantuml/plantuml/releases/download/v1.2023.6/plantuml.jar -O plantuml.jar
 # Render PNG
 java -jar plantuml.jar sequence_diagram.puml
 java -jar plantuml.jar use_case_diagram.puml
 # For SVG
 java -jar plantuml.jar -tsvg sequence_diagram.puml
 ```

 2) Using Docker (no Java install):

 ```bash
 # Render PNG
 docker run --rm -v "$PWD":/workspace plantuml/plantuml -tpng /workspace/documentation/diagrams/sequence_diagram.puml
 # Render SVG
 docker run --rm -v "$PWD":/workspace plantuml/plantuml -tsvg /workspace/documentation/diagrams/use_case_diagram.puml
 ```

 3) VSCode: install 'PlantUML' extension and open the `.puml` files; use the preview panel and export options.

 Notes:
 - The diagrams are authored in PlantUML to keep them human-editable. If you prefer `mermaid`, I can add `*.md` mermaid snippets.
 - If you want, I can generate `.png`/`.svg` assets and commit them to the repo or add a CI job to render them automatically.
