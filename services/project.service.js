const projectRepository = require('../dal/repositories/project.repository')

const tasksRepository = require('../dal/repositories/task.repository');
function getProjects(userId) {
    return projectRepository.getProjects(userId);
}

function createProject(projectInfo, userId) {
    projectInfo.userId = userId
    return projectRepository.createProject(projectInfo);
}

async function getProject(id) {
    return projectRepository.getProject(id)
}

async function deleteProject(id) {
    let project = projectRepository.getProject(id);
    if (!project) {
        return false;
    }
    tasksRepository.removeProjectIdFromTasks(id)
    // remove projectId from all tasks that have this projectId
    await projectRepository.deleteProject(id);
    return true;
}

async function updateProject(id, projectInfo) {
    let project = await projectRepository.getProject(id);
    if (!project) {
        throw new Error('Project not found');
    }
    return project.update(projectInfo);
}

module.exports = {
    getProjects, 
    getProject,
    createProject,
    updateProject,
    deleteProject
}