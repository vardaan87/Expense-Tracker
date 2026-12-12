
pipeline {
    agent any

    environment {
        APP_SERVER = 'ubuntu@172.31.41.22'
        APP_DIR = '/home/ubuntu/Expense-Tracker'
    }

    stages {
        stage('Clone Repository') {
            steps {
                git branch: 'main',
                    url: 'https://github.com/vardaan87/Expense-Tracker.git'
            }
        }

        stage('Validate JavaScript') {
            steps {
                sh 'node --check server.js'
            }
        }

        stage('Deploy to EC2') {
            steps {
                sshagent(credentials: ['ec2-deploy-key']) {
                    sh '''
                        ssh -o StrictHostKeyChecking=accept-new $APP_SERVER "
                            cd $APP_DIR &&
                            git pull --ff-only origin main &&
                            npm ci --omit=dev &&
                            pm2 restart server
                        "
                    '''
                }
            }
        }
    }
}
