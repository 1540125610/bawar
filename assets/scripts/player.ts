import { _decorator, CapsuleCharacterController, Component, EventKeyboard, geometry, Input, input, KeyCode, Node, PhysicsSystem, v3, Vec2, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('player')
export class player extends Component {
    /**人物移动数据*/
    private playerMove = new Vec3(0,0,0);
    /**人物移动速度*/
    speed = 0;
    /**人物默认移动速度*/
    private defuleSpeed = 0.5;

    /** 角色控制器 */
    capsuleCharacterController:CapsuleCharacterController = null

    protected onLoad(): void {
        input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.on(Input.EventType.KEY_UP, this.onKeyUp, this);

    }

    onDestroy () {
        input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.off(Input.EventType.KEY_UP, this.onKeyUp, this);
    }

    protected start(): void {
        this.speed = this.defuleSpeed
        this.capsuleCharacterController = this.node.getComponent(CapsuleCharacterController);
    }

    /********************************************************* 键盘移动 *****************************************/

    //检测键盘按下
    onKeyDown (event: EventKeyboard) {
        switch(event.keyCode) {
            case KeyCode.KEY_A:
                this.playerMove.x = this.speed;
                break;
            case KeyCode.KEY_D:
                this.playerMove.x = this.speed * -1;
                break;
            case KeyCode.KEY_W:
                this.playerMove.z = this.speed;
                break;
            case KeyCode.KEY_S:
                this.playerMove.z = this.speed* -1;
                break;
            case KeyCode.SPACE:
                this.jump();
                break;
        }
    }

    //检测键盘抬起
    onKeyUp (event: EventKeyboard) {
        switch(event.keyCode) {
            case KeyCode.KEY_A:
                this.playerMove.x = 0;
                break;
            case KeyCode.KEY_D:
                this.playerMove.x = 0;
                break;
            case KeyCode.KEY_W:
                this.playerMove.z = 0;
                break;
            case KeyCode.KEY_S:
                this.playerMove.z = 0;
                break;
        }
    }
    
    

    update(deltaTime: number) {
        //重力
        this.setGravity(deltaTime);

        //物体移动
        if(this.playerMove != Vec3.ZERO){
            // console.log("移动",this.playerMove);
            this.capsuleCharacterController.move(this.playerMove);
        }
    }

    //*************************************************************** 重力系统 ****************************************************************/
    /** 跳跃力度 */
    private jumpForce = 0.5;

    /** 重力 */
    private gravity = -1;

    @property
    rayLength = 0.3;   // 向下射线长度

    @property
    groundOffset = 0.15; // 判定在地距离

    /** 下落速度 */
    private verticalVelocity = 0;

    /** 设置重力 */
    setGravity(dt){
        //检查重力
        this.checkGrounded()


        // 重力检测
        if (!this._isGrounded) {
            this.verticalVelocity += this.gravity * dt;

        } else {
            // 当在地面时，防止无限积累下落速度
            if (this.verticalVelocity < 0) this.verticalVelocity = 0;
        }

        this.playerMove.y = this.verticalVelocity;
    }
    /** 是否是地面 */
    private _isGrounded = false;

    /** 射线检查地面 */
    private checkGrounded() {
        const origin = new Vec3();
        this.node.getWorldPosition(origin);


        const ray = geometry.Ray.create(origin.x, origin.y, origin.z, 0, this.capsuleCharacterController.height, 0);
        const hit = PhysicsSystem.instance.raycastClosest(ray, 0xffffffff, this.rayLength, true);

        if (hit) {
            const result = PhysicsSystem.instance.raycastClosestResult;
            const distance = Vec3.distance(origin, result.hitPoint);
            this._isGrounded = distance <= this.groundOffset;
        } else {
            this._isGrounded = false;
        }
    }


    /** 跳跃 */
    private jump() {
        if (this._isGrounded) {
            this.verticalVelocity = this.jumpForce;
            this._isGrounded = false;
        }
    }
}


