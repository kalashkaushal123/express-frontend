
pipeline {
    agent any

    triggers {
        githubPush()
    }

    options {
        timestamps()
        skipDefaultCheckout(true)
    }

    environment {
        DEPLOY_DIR = '/opt/apps/express_app'
        SERVICE_NAME = 'express-app'
    }

    stages {

        stage('Checkout Code') {
            steps {
                checkout scm
            }
        }

        stage('Install Node Dependencies') {
            steps {
                sh '''
                    node --version
                    npm --version
                    npm install --omit=dev
                '''
            }
        }

        stage('Test Express Application') {
            steps {
                sh '''
                    node --check server.js
                    test -f package.json
                    test -f server.js
                '''
            }
        }

        stage('Deploy Express Application') {
            steps {
                sh '''
                    rsync -a --delete \
                      --exclude='.git' \
                      --exclude='node_modules' \
                      ./ "$DEPLOY_DIR/"

                    cd "$DEPLOY_DIR"
                    npm install --omit=dev

                    sudo -n /usr/bin/systemctl restart "$SERVICE_NAME"
                '''
            }
        }

        stage('Verify Express Deployment') {
            steps {
                sh '''
                    for i in $(seq 1 15); do
                        if curl -fsS http://127.0.0.1:3000/health; then
                            exit 0
                        fi
                        sleep 2
                    done

                    echo "Express health check failed"
                    exit 1
                '''
            }
        }
    }

    post {
        success {
            echo 'Express application deployed successfully!'
        }

        failure {
            echo 'Express deployment failed. Check the console output.'
        }
    }
}
