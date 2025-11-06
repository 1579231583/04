// 从Chrome存储中加载所有指令
function loadCommands() {
  chrome.storage.sync.get(['commands'], function(result) {
    const commands = result.commands || [];
    displayCommands(commands);
  });
}

// 显示指令列表
function displayCommands(commands) {
  const commandList = document.getElementById('commandList');
  
  if (commands.length === 0) {
    commandList.innerHTML = '<div class="no-commands">暂无保存的指令</div>';
    return;
  }
  
  // 清空现有列表
  commandList.innerHTML = '';
  
  // 为每个指令创建DOM元素
  commands.forEach((command, index) => {
    const commandItem = document.createElement('div');
    commandItem.className = 'command-item';
    commandItem.innerHTML = `
      <div class="command-header">
        <div class="command-name">${command.name}</div>
        <div>
          <button class="copy-btn" data-index="${index}">复制</button>
          <button class="delete-btn" data-index="${index}">删除</button>
        </div>
      </div>
      <div class="command-content">${command.content}</div>
    `;
    commandList.appendChild(commandItem);
  });
  
  // 为复制按钮添加事件监听器
  document.querySelectorAll('.copy-btn').forEach(button => {
    button.addEventListener('click', function() {
      const index = parseInt(this.getAttribute('data-index'));
      copyCommand(index);
    });
  });
  
  // 为删除按钮添加事件监听器
  document.querySelectorAll('.delete-btn').forEach(button => {
    button.addEventListener('click', function() {
      const index = parseInt(this.getAttribute('data-index'));
      deleteCommand(index);
    });
  });
}

// 复制指令内容到剪贴板
function copyCommand(index) {
  chrome.storage.sync.get(['commands'], function(result) {
    const commands = result.commands || [];
    if (index >= 0 && index < commands.length) {
      const content = commands[index].content;
      
      // 使用Clipboard API复制内容
      navigator.clipboard.writeText(content).then(() => {
        // 显示复制成功的提示
        const copyBtn = document.querySelector(`.copy-btn[data-index="${index}"]`);
        const originalText = copyBtn.textContent;
        copyBtn.textContent = '已复制';
        setTimeout(() => {
          copyBtn.textContent = originalText;
        }, 2000);
      }).catch(err => {
        console.error('复制失败:', err);
        alert('复制失败，请手动复制');
      });
    }
  });
}

// 删除指令
function deleteCommand(index) {
  chrome.storage.sync.get(['commands'], function(result) {
    const commands = result.commands || [];
    if (index >= 0 && index < commands.length) {
      // 从数组中移除指定索引的指令
      commands.splice(index, 1);
      
      // 保存更新后的指令列表
      chrome.storage.sync.set({commands: commands}, function() {
        // 重新加载显示指令列表
        loadCommands();
      });
    }
  });
}

// 保存新指令
function saveCommand() {
  const nameInput = document.getElementById('commandName');
  const contentInput = document.getElementById('commandContent');
  
  const name = nameInput.value.trim();
  const content = contentInput.value.trim();
  
  // 验证输入
  if (!name || !content) {
    alert('请填写指令名称和内容');
    return;
  }
  
  // 获取现有的指令列表
  chrome.storage.sync.get(['commands'], function(result) {
    const commands = result.commands || [];
    
    // 添加新指令到列表开头
    commands.unshift({
      name: name,
      content: content,
      createdAt: new Date().toISOString()
    });
    
    // 保存更新后的指令列表
    chrome.storage.sync.set({commands: commands}, function() {
      // 清空输入框
      nameInput.value = '';
      contentInput.value = '';
      
      // 重新加载显示指令列表
      loadCommands();
    });
  });
}

// 搜索指令
function searchCommands() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  
  chrome.storage.sync.get(['commands'], function(result) {
    let commands = result.commands || [];
    
    // 如果有搜索词，过滤指令
    if (searchTerm) {
      commands = commands.filter(command => 
        command.name.toLowerCase().includes(searchTerm) || 
        command.content.toLowerCase().includes(searchTerm)
      );
    }
    
    displayCommands(commands);
  });
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
  // 加载指令列表
  loadCommands();
  
  // 为保存按钮添加事件监听器
  document.getElementById('saveBtn').addEventListener('click', saveCommand);
  
  // 为搜索输入框添加事件监听器
  document.getElementById('searchInput').addEventListener('input', searchCommands);
});