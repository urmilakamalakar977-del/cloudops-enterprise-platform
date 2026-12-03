pipeline {
  agent any

  environment {
    AWS_REGION = 'ap-south-1'
    TF_IN_AUTOMATION = 'true'
  }

  stages {
    stage('Install & Unit Test') {
      steps {
        sh 'npm ci'
        sh 'npm test'
      }
    }

    stage('Build Next.js Portal') {
      steps {
        sh 'npm run build'
      }
    }

    stage('Containerize Microservices') {
      steps {
        sh 'docker build -t cloudops/order-api:${BUILD_NUMBER} ./services/order-api'
        sh 'docker build -t cloudops/stream-ml-worker:${BUILD_NUMBER} ./services/stream-ml-worker'
      }
    }

    stage('Terraform Validate & Plan') {
      steps {
        dir('infra/terraform') {
          sh 'terraform init -backend=false'
          sh 'terraform validate'
        }
      }
    }

    stage('Deploy to EKS') {
      when { branch 'main' }
      steps {
        sh 'kubectl apply -f k8s/'
      }
    }
  }
}
