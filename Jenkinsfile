
pipeline {
    agent any

    options {
        timestamps()
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh '''
                    npm install
                '''
            }
        }

        stage('Unit and Integration Tests') {
            steps {
                sh '''
                    npm test
                '''
            }
        }

        stage('Deploy Express') {
            steps {
                sh '''
                    rsync -a --delete \
                      --exclude='.git' \
                      --exclude='node_modules' \
                      ./ /opt/apps/express_app/

                    cd /opt/apps/express_app
                    npm install --omit=dev

                    sudo -n /usr/bin/systemctl restart express-app
                '''
            }
        }

        stage('Health Check') {
            steps {
                sh '''
                    sleep 3
                    curl --fail http://127.0.0.1:3000/health
                    curl --fail http://127.0.0.1:3000/api/students
                '''
            }
        }
    }

    post {
        success {
            echo 'Express deployment successful!'
        }

        failure {
            echo 'Express deployment failed!'
        }
    }
}
