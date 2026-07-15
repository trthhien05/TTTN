import os
import glob

POM_ADDITION = """
        <!-- Tracing & Logging -->
        <dependency>
            <groupId>io.micrometer</groupId>
            <artifactId>micrometer-tracing-bridge-brave</artifactId>
        </dependency>
        <dependency>
            <groupId>io.zipkin.reporter2</groupId>
            <artifactId>zipkin-reporter-brave</artifactId>
        </dependency>
        <dependency>
            <groupId>net.logstash.logback</groupId>
            <artifactId>logstash-logback-encoder</artifactId>
            <version>7.4</version>
        </dependency>
    </dependencies>"""

LOGBACK_CONTENT = """<?xml version="1.0" encoding="UTF-8"?>
<configuration>
    <include resource="org/springframework/boot/logging/logback/defaults.xml" />
    <include resource="org/springframework/boot/logging/logback/console-appender.xml" />
    
    <appender name="LOGSTASH" class="net.logstash.logback.appender.LogstashTcpSocketAppender">
        <destination>localhost:5000</destination>
        <encoder class="net.logstash.logback.encoder.LogstashEncoder" />
    </appender>

    <root level="INFO">
        <appender-ref ref="CONSOLE" />
        <appender-ref ref="LOGSTASH" />
    </root>
</configuration>
"""

ZIPKIN_PROP_APPEND = "\nmanagement.tracing.sampling.probability=1.0\nmanagement.zipkin.tracing.endpoint=http://localhost:9411/api/v2/spans\n"

root_dir = r"D:\e-commerce-microservices-master"

for dir_name in os.listdir(root_dir):
    full_dir = os.path.join(root_dir, dir_name)
    if os.path.isdir(full_dir):
        pom_path = os.path.join(full_dir, "pom.xml")
        if os.path.exists(pom_path):
            # Update pom.xml
            with open(pom_path, "r", encoding="utf-8") as f:
                content = f.read()
            if "micrometer-tracing-bridge-brave" not in content:
                content = content.replace("</dependencies>", POM_ADDITION, 1)
                with open(pom_path, "w", encoding="utf-8") as f:
                    f.write(content)
            
            # Add logback-spring.xml and update properties
            resources_dir = os.path.join(full_dir, "src", "main", "resources")
            if os.path.exists(resources_dir):
                logback_path = os.path.join(resources_dir, "logback-spring.xml")
                with open(logback_path, "w", encoding="utf-8") as f:
                    f.write(LOGBACK_CONTENT)
                
                app_prop_path = os.path.join(resources_dir, "application.properties")
                if os.path.exists(app_prop_path):
                    with open(app_prop_path, "r", encoding="utf-8") as f:
                        prop_content = f.read()
                    if "management.zipkin" not in prop_content:
                        with open(app_prop_path, "a", encoding="utf-8") as f:
                            f.write(ZIPKIN_PROP_APPEND)
print("Finished patching all microservices for ELK and Zipkin.")
