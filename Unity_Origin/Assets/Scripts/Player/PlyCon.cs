using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class PlyCon : MonoBehaviour
{
    public PlyBulletList bulletList;
    public MainSoundManager sm;

    [SerializeField] private float moveSpeed;
    [SerializeField] private float rotateSpeed;

    private Rigidbody2D rigi;

    private void Start()
    {
        rigi = GetComponent<Rigidbody2D>();
    }

    private void Update()
    {
        if (!Setting.set.onPause)
        {
            if (Ninput.GetButtonDown(Setting.set.key[Setting.set.GetKeyIndexName("atkBt")]))
                Fire();
        }
    }

    private void FixedUpdate()
    {
        if (!Setting.set.onPause)
        {
            Move(Ninput.GetAxisRaw(Setting.set.axis[Setting.set.GetAxisIndexName("yAxis")]));
            Rotate(Ninput.GetAxisRaw(Setting.set.axis[Setting.set.GetAxisIndexName("xAxis")]));
        }
    }

    private void Fire()
    {
        sm.PlayShoot();
        bulletList.onBullet();
    }

    private void Move(float UD)
    {
        if (UD != 0)
            rigi.MovePosition(transform.position + transform.up * UD * moveSpeed * Time.fixedDeltaTime);
    }

    private void Rotate(float LR)
    {
        if (LR != 0)
            rigi.rotation -= LR * rotateSpeed * Time.fixedDeltaTime;
    }
}
