import { _decorator, Component, EventMouse, Input, input, math, Node, Quat, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('scr_cameraMove')
export class scr_cameraMove extends Component {
    @property(Node)
    target: Node | null = null; // 角色节点

    @property
    distance: number = 5; // 摄像机距离角色

    @property
    height: number = 2; // 摄像机高度

    @property
    rotationSpeed: number = 0.2; // 鼠标旋转速度

    private _yaw: number = 0; // 水平旋转角度
    private _pitch: number = 15; // 垂直旋转角度
    private _cameraPos: Vec3 = new Vec3();

    start() {
        input.on(Input.EventType.MOUSE_MOVE, this.onMouseMove, this);
    }

    onDestroy() {
        input.off(Input.EventType.MOUSE_MOVE, this.onMouseMove, this);
    }

    private onMouseMove(event: EventMouse) {
        // 获取鼠标相对于上一次事件的水平移动量（X 轴）
        const dx = event.getDeltaX();
        // 获取鼠标相对于上一次事件的垂直移动量（Y 轴）
        const dy = event.getDeltaY();
    
        // 更新水平旋转角（yaw），鼠标向右移动视角向左旋转
        this._yaw -= dx * this.rotationSpeed;
    
        // 更新垂直旋转角（pitch），并限制在 [-30, 60] 度范围
        // 鼠标向下移动视角向下旋转
        this._pitch = math.clamp(
            this._pitch + dy * this.rotationSpeed, // 根据鼠标移动更新 pitch
            -30, // 最小俯仰角，防止向下看过低
            15   // 最大俯仰角，防止向上看过高
        );
    }

    update(deltaTime: number) {
        if (!this.target) return;

        // 获取角色位置
        const targetPos = this.target.getWorldPosition();

        // 计算旋转四元数
        const rot = new Quat();
        Quat.fromEuler(rot, this._pitch, this._yaw, 0);

        // 摄像机偏移
        const offset = new Vec3(0, this.height, this.distance);
        Vec3.transformQuat(offset, offset, rot);

        // 摄像机位置 = 角色位置 + 偏移
        Vec3.add(this._cameraPos, targetPos, offset);
        this.node.setWorldPosition(this._cameraPos);

        // 摄像机始终看向角色
        this.node.lookAt(targetPos);
    }

    // 提供角色使用的摄像机朝向（水平 yaw）
    public getYaw(): number {
        return this._yaw;
    }
}


